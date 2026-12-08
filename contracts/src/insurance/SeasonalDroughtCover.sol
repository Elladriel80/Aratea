// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

import {IChirpsSeasonOracle} from "../interfaces/IChirpsSeasonOracle.sol";
import {CivilTime, SeasonalSettlementCalendar} from "./SeasonalSettlementCalendar.sol";

/// @title  SeasonalDroughtCover — one DJF parametric cover, threshold frozen up front
/// @notice Pays the sum assured when the finalized CHIRPS index is at or below
///         the threshold committed at construction. Keeps the premium otherwise.
///         Refunds the premium if the final source never arrives.
///
///         This is not PolicyRegistry. PolicyRegistry settles a daily temperature
///         in degrees Fahrenheit. This contract settles one Mediterranean DJF
///         rainfall index. Spec: docs/SETTLEMENT-SPEC.md.
///
///         Amounts use the token's 6-decimal unit. On the demonstration that
///         token is SepoliaDemoToken (aUSD), not USDC and not real money.
contract SeasonalDroughtCover is AccessControl, ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 private constant BPS = 10_000;

    struct SeasonTerms {
        uint64 subscriptionClosesAt;
        uint64 seasonStartsAt;
        uint64 paperRecordDeadline;
        bool paperRetroactive;
        uint256 thresholdMilliMm;
        uint16 percentileBps;
        bytes32 climatologyHash;
        uint16 premiumBps;
        uint16 climatologyLastFebruaryYear;
    }

    enum CoverState {
        None,
        Active,
        Triggered,
        NotTriggered,
        Refunded
    }

    struct Cover {
        address subscriber;
        uint256 sumAssured;
        uint256 premium;
        uint64 subscribedAt;
        uint64 recordedAt;
        CoverState state;
    }

    IERC20 public immutable asset;
    IChirpsSeasonOracle public immutable oracle;

    /// @dev Written once in the constructor. There is no setter.
    SeasonTerms private _terms;
    bytes32 public immutable thresholdCommitment;

    uint256 public activeReserved;
    uint256 public activePremiums;

    mapping(bytes32 => Cover) private _covers;
    mapping(address => uint256) private _nonces;

    error ZeroAddress();
    error ZeroAmount();
    error ZeroHash();
    error ZeroPremium();
    error PercentileNotSupported(uint16 percentileBps_);
    error PremiumBpsOutOfRange(uint16 premiumBps_);
    error SeasonStartsBeforeClose(uint64 seasonStartsAt_, uint64 subscriptionClosesAt_);
    error SettlementTooEarly(uint64 settlementNotBefore_, uint64 seasonStartsAt_);
    error BoxMismatch(bytes32 got, bytes32 expected);
    error ClimatologyIncludesOpenFebruary(uint16 year);
    error ClimatologyMissesLastFebruary(uint16 year);
    error PaperCloseStillInFuture(uint64 subscriptionClosesAt_);
    error PaperRecordDeadlinePassed(uint64 deadline);
    error PaperRecordTooLate(uint64 deadline);
    error PaperDeadlineOnLiveSeason();
    error LiveCloseAlreadyPassed(uint64 subscriptionClosesAt_);
    error SubscriptionLeadTooShort(uint64 leadSeconds);
    error PaperSeasonIsRecordOnly();
    error NotPaperSeason();
    error SubscriptionClosed(uint64 now_, uint64 closedAt);
    error OracleAlreadyPosted();
    error SumAssuredTooSmall(uint256 sumAssured, uint256 minimum);
    error PremiumNotReceived(uint256 expected, uint256 received);
    error InsufficientReserve(uint256 required, uint256 available);
    error CoverNotFound(bytes32 coverId);
    error CoverNotActive(bytes32 coverId);
    error NotSubscriber(bytes32 coverId);
    error SettlementNotFinal();
    error NotRefundable();
    error SurplusExceeded(uint256 amount, uint256 surplus);

    event SeasonParametersFrozen(
        uint256 thresholdMilliMm,
        uint16 percentileBps,
        bytes32 climatologyHash,
        bytes32 thresholdCommitment,
        bytes32 pinnedScriptHash,
        bytes32 medBoxId,
        uint16 climatologyFirstFebruaryYear,
        uint16 climatologyLastFebruaryYear,
        uint16 premiumBps,
        bool paperRetroactive,
        uint64 subscriptionClosesAt,
        uint64 seasonStartsAt
    );
    event CapitalDeposited(address indexed from, uint256 amount);
    event SurplusWithdrawn(address indexed to, uint256 amount);
    event CoverOpened(
        bytes32 indexed coverId,
        address indexed subscriber,
        uint256 sumAssured,
        uint256 premium,
        uint64 subscribedAt,
        uint64 recordedAt
    );
    event CoverChallenged(bytes32 indexed coverId, address indexed subscriber, bytes32 objectionHash);
    event CoverTriggered(
        bytes32 indexed coverId,
        address indexed subscriber,
        uint256 payout,
        uint256 indexMilliMm,
        bytes32 sourceFileHash,
        bytes32 scriptHash
    );
    event CoverNotTriggered(bytes32 indexed coverId, uint256 indexMilliMm, bytes32 sourceFileHash, bytes32 scriptHash);
    event CoverRefunded(bytes32 indexed coverId, address indexed subscriber, uint256 premium);

    constructor(
        address admin,
        address asset_,
        address oracle_,
        SeasonTerms memory terms
    ) {
        if (admin == address(0) || asset_ == address(0) || oracle_ == address(0)) revert ZeroAddress();
        _validate(oracle_, terms);
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        asset = IERC20(asset_);
        oracle = IChirpsSeasonOracle(oracle_);
        _terms = terms;
        thresholdCommitment = _commitment(terms);
        _emitFrozen();
    }

    function subscriptionClosesAt() external view returns (uint64) {
        return _terms.subscriptionClosesAt;
    }

    function seasonStartsAt() external view returns (uint64) {
        return _terms.seasonStartsAt;
    }

    function paperRecordDeadline() external view returns (uint64) {
        return _terms.paperRecordDeadline;
    }

    function paperRetroactive() external view returns (bool) {
        return _terms.paperRetroactive;
    }

    function thresholdMilliMm() external view returns (uint256) {
        return _terms.thresholdMilliMm;
    }

    function percentileBps() external view returns (uint16) {
        return _terms.percentileBps;
    }

    function climatologyHash() external view returns (bytes32) {
        return _terms.climatologyHash;
    }

    function climatologyFirstFebruaryYear() external pure returns (uint16) {
        return SeasonalSettlementCalendar.CLIMATOLOGY_FIRST_FEBRUARY_YEAR;
    }

    function climatologyLastFebruaryYear() external view returns (uint16) {
        return _terms.climatologyLastFebruaryYear;
    }

    function premiumBps() external view returns (uint16) {
        return _terms.premiumBps;
    }

    function quote(
        uint256 sumAssured
    ) public view returns (uint256 premium) {
        if (sumAssured < SeasonalSettlementCalendar.MIN_SUM_ASSURED) {
            revert SumAssuredTooSmall(sumAssured, SeasonalSettlementCalendar.MIN_SUM_ASSURED);
        }
        premium = sumAssured * _terms.premiumBps / BPS;
        if (premium == 0) revert ZeroPremium();
    }

    function depositCapital(
        uint256 amount
    ) external onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        if (amount == 0) revert ZeroAmount();
        asset.safeTransferFrom(msg.sender, address(this), amount);
        emit CapitalDeposited(msg.sender, amount);
    }

    /// @notice Withdraw tokens that are not locking an active sum assured.
    function withdrawSurplus(
        address to,
        uint256 amount
    ) external onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        uint256 surplus = asset.balanceOf(address(this)) - activeReserved;
        if (amount > surplus) revert SurplusExceeded(amount, surplus);
        asset.safeTransfer(to, amount);
        emit SurplusWithdrawn(to, amount);
    }

    /// @notice Live subscription. Disabled on a paper-retroactive demonstration season.
    function subscribe(
        uint256 sumAssured
    ) external nonReentrant returns (bytes32 coverId) {
        if (_terms.paperRetroactive) revert PaperSeasonIsRecordOnly();
        uint64 now_ = uint64(block.timestamp);
        if (now_ > _terms.subscriptionClosesAt) revert SubscriptionClosed(now_, _terms.subscriptionClosesAt);
        coverId = _openCover(msg.sender, sumAssured, now_, now_);
    }

    /// @notice Admin records a paper subscription. The stored subscription instant
    ///         is `subscriptionClosesAt`, not the block time. `recordedAt` is the block time.
    function registerPaperCover(
        address subscriber,
        uint256 sumAssured
    ) external onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant returns (bytes32 coverId) {
        if (!_terms.paperRetroactive) revert NotPaperSeason();
        uint64 now_ = uint64(block.timestamp);
        if (now_ > _terms.paperRecordDeadline) revert PaperRecordDeadlinePassed(_terms.paperRecordDeadline);
        if (oracle.phase() != IChirpsSeasonOracle.Phase.AwaitingFinal) revert OracleAlreadyPosted();
        coverId = _openCover(subscriber, sumAssured, _terms.subscriptionClosesAt, now_);
    }

    function challenge(
        bytes32 coverId,
        bytes32 objectionHash
    ) external nonReentrant {
        Cover storage c = _covers[coverId];
        if (c.subscriber == address(0)) revert CoverNotFound(coverId);
        if (c.subscriber != msg.sender) revert NotSubscriber(coverId);
        if (c.state != CoverState.Active) revert CoverNotActive(coverId);
        oracle.openChallenge(msg.sender, objectionHash);
        emit CoverChallenged(coverId, msg.sender, objectionHash);
    }

    function submitReproduction(
        uint256 indexMilliMm,
        bytes32 decemberHash,
        bytes32 januaryHash,
        bytes32 februaryHash
    ) external nonReentrant {
        oracle.submitReproduction(msg.sender, indexMilliMm, decemberHash, januaryHash, februaryHash);
    }

    /// @notice Settle one cover once the oracle phase is Final.
    ///         Index <= threshold pays the sum assured. Above the threshold, the premium stays.
    function settleCover(
        bytes32 coverId
    ) external nonReentrant {
        _moveOracleToTerminal();
        if (oracle.phase() != IChirpsSeasonOracle.Phase.Final) revert SettlementNotFinal();

        Cover storage c = _covers[coverId];
        if (c.subscriber == address(0)) revert CoverNotFound(coverId);
        if (c.state != CoverState.Active) revert CoverNotActive(coverId);

        IChirpsSeasonOracle.Settlement memory posted = oracle.settlement();
        if (!posted.finalized) revert SettlementNotFinal();

        activeReserved -= c.sumAssured;
        activePremiums -= c.premium;
        if (posted.indexMilliMm <= _terms.thresholdMilliMm) {
            c.state = CoverState.Triggered;
            asset.safeTransfer(c.subscriber, c.sumAssured);
            emit CoverTriggered(
                coverId, c.subscriber, c.sumAssured, posted.indexMilliMm, posted.sourceFileHash, posted.scriptHash
            );
        } else {
            c.state = CoverState.NotTriggered;
            emit CoverNotTriggered(coverId, posted.indexMilliMm, posted.sourceFileHash, posted.scriptHash);
        }
    }

    /// @notice Return the premium when the final source never arrived.
    function refundCover(
        bytes32 coverId
    ) external nonReentrant {
        if (oracle.phase() == IChirpsSeasonOracle.Phase.AwaitingFinal) {
            oracle.markSourceExpired();
        }
        if (oracle.phase() != IChirpsSeasonOracle.Phase.ExpiredUnposted) revert NotRefundable();

        Cover storage c = _covers[coverId];
        if (c.subscriber == address(0)) revert CoverNotFound(coverId);
        if (c.state != CoverState.Active) revert CoverNotActive(coverId);

        activeReserved -= c.sumAssured;
        activePremiums -= c.premium;
        c.state = CoverState.Refunded;
        asset.safeTransfer(c.subscriber, c.premium);
        emit CoverRefunded(coverId, c.subscriber, c.premium);
    }

    function getCover(
        bytes32 coverId
    ) external view returns (Cover memory) {
        return _covers[coverId];
    }

    function _moveOracleToTerminal() private {
        IChirpsSeasonOracle.Phase current = oracle.phase();
        if (current == IChirpsSeasonOracle.Phase.Posted) {
            oracle.finalizeUnchallenged();
        } else if (current == IChirpsSeasonOracle.Phase.Challenged) {
            oracle.lapseChallenge();
        } else if (current == IChirpsSeasonOracle.Phase.ChallengedWithDissent) {
            oracle.expireDissent();
        }
    }

    function _validate(
        address oracle_,
        SeasonTerms memory terms
    ) private view {
        if (
            terms.percentileBps != SeasonalSettlementCalendar.PERCENTILE_20_BPS
                && terms.percentileBps != SeasonalSettlementCalendar.PERCENTILE_33_BPS
        ) {
            revert PercentileNotSupported(terms.percentileBps);
        }
        if (terms.climatologyHash == bytes32(0)) revert ZeroHash();
        if (terms.premiumBps == 0 || terms.premiumBps > SeasonalSettlementCalendar.MAX_PREMIUM_BPS) {
            revert PremiumBpsOutOfRange(terms.premiumBps);
        }
        if (terms.seasonStartsAt <= terms.subscriptionClosesAt) {
            revert SeasonStartsBeforeClose(terms.seasonStartsAt, terms.subscriptionClosesAt);
        }

        IChirpsSeasonOracle bound = IChirpsSeasonOracle(oracle_);
        if (bound.pinnedScriptHash() == bytes32(0)) revert ZeroHash();
        bytes32 box = bound.medBoxId();
        if (box != SeasonalSettlementCalendar.MED_BOX_ID) {
            revert BoxMismatch(box, SeasonalSettlementCalendar.MED_BOX_ID);
        }

        uint64 settlementNotBefore_ = bound.settlementNotBefore();
        if (settlementNotBefore_ < terms.seasonStartsAt + SeasonalSettlementCalendar.MIN_SEASON_TO_SETTLEMENT) {
            revert SettlementTooEarly(settlementNotBefore_, terms.seasonStartsAt);
        }

        uint16 lastYear = terms.climatologyLastFebruaryYear;
        if (CivilTime.march1Utc(lastYear) > terms.subscriptionClosesAt) {
            revert ClimatologyIncludesOpenFebruary(lastYear);
        }
        if (CivilTime.march1Utc(uint256(lastYear) + 1) <= terms.subscriptionClosesAt) {
            revert ClimatologyMissesLastFebruary(lastYear);
        }

        uint64 now_ = uint64(block.timestamp);
        if (terms.paperRetroactive) {
            if (terms.subscriptionClosesAt >= now_) revert PaperCloseStillInFuture(terms.subscriptionClosesAt);
            if (terms.paperRecordDeadline <= now_) revert PaperRecordDeadlinePassed(terms.paperRecordDeadline);
            if (terms.paperRecordDeadline >= settlementNotBefore_) {
                revert PaperRecordTooLate(terms.paperRecordDeadline);
            }
        } else {
            if (terms.paperRecordDeadline != 0) revert PaperDeadlineOnLiveSeason();
            if (terms.subscriptionClosesAt <= now_) revert LiveCloseAlreadyPassed(terms.subscriptionClosesAt);
            uint64 lead = terms.seasonStartsAt - terms.subscriptionClosesAt;
            if (lead < SeasonalSettlementCalendar.SUBSCRIPTION_LEAD) revert SubscriptionLeadTooShort(lead);
        }
    }

    function _commitment(
        SeasonTerms memory terms
    ) private pure returns (bytes32) {
        return keccak256(
            abi.encode(
                terms.thresholdMilliMm,
                terms.percentileBps,
                terms.climatologyHash,
                SeasonalSettlementCalendar.CLIMATOLOGY_FIRST_FEBRUARY_YEAR,
                terms.climatologyLastFebruaryYear
            )
        );
    }

    function _emitFrozen() private {
        emit SeasonParametersFrozen(
            _terms.thresholdMilliMm,
            _terms.percentileBps,
            _terms.climatologyHash,
            thresholdCommitment,
            oracle.pinnedScriptHash(),
            oracle.medBoxId(),
            SeasonalSettlementCalendar.CLIMATOLOGY_FIRST_FEBRUARY_YEAR,
            _terms.climatologyLastFebruaryYear,
            _terms.premiumBps,
            _terms.paperRetroactive,
            _terms.subscriptionClosesAt,
            _terms.seasonStartsAt
        );
    }

    function _openCover(
        address subscriber,
        uint256 sumAssured,
        uint64 subscribedAt,
        uint64 recordedAt
    ) private returns (bytes32 coverId) {
        if (subscriber == address(0)) revert ZeroAddress();
        uint256 premium = quote(sumAssured);
        uint256 nonce = _nonces[subscriber];
        _nonces[subscriber] = nonce + 1;
        coverId = keccak256(abi.encode(subscriber, nonce, subscribedAt));

        uint256 balanceBefore = asset.balanceOf(address(this));
        asset.safeTransferFrom(subscriber, address(this), premium);
        uint256 received = asset.balanceOf(address(this)) - balanceBefore;
        if (received != premium) revert PremiumNotReceived(premium, received);

        uint256 required = activeReserved + sumAssured;
        uint256 available = asset.balanceOf(address(this));
        if (available < required) revert InsufficientReserve(required, available);

        activeReserved = required;
        activePremiums += premium;
        _covers[coverId] = Cover({
            subscriber: subscriber,
            sumAssured: sumAssured,
            premium: premium,
            subscribedAt: subscribedAt,
            recordedAt: recordedAt,
            state: CoverState.Active
        });
        emit CoverOpened(coverId, subscriber, sumAssured, premium, subscribedAt, recordedAt);
    }
}
