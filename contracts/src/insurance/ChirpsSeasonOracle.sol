// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

import {IChirpsSeasonOracle} from "../interfaces/IChirpsSeasonOracle.sol";
import {SeasonalSettlementCalendar} from "./SeasonalSettlementCalendar.sol";

/// @title  ChirpsSeasonOracle — testnet post of one DJF CHIRPS-final index
/// @notice The keeper posts the seasonal index and the keccak256 of the three
///         final monthly `.tif` files (CHIRPS v3.0). The contract checks the calendar and
///         the pinned script hash. It does not download CHIRPS and it does not
///         recompute the spatial mean.
///
///         Dispute, in short:
///           - a cover holder can object for 14 days and submit another tuple;
///           - the same tuple finalizes the post immediately;
///           - a different tuple is stored, and the keeper may adopt it once,
///             which opens a fresh 14-day window;
///           - if the keeper does not adopt it, the original post finalizes
///             and the dissent stays on-chain.
///         A missing final at `sourceDeadline` expires the source. Premium
///         refund is the cover's job. There is no preliminary-product path.
///
///         Spec: docs/SETTLEMENT-SPEC.md. Arbitrum Sepolia demonstration only.
contract ChirpsSeasonOracle is AccessControl, IChirpsSeasonOracle {
    bytes32 public constant KEEPER_ROLE = keccak256("KEEPER_ROLE");
    bytes32 public constant COVER_ROLE = keccak256("COVER_ROLE");

    uint64 public constant DISPUTE_WINDOW = SeasonalSettlementCalendar.DISPUTE_WINDOW;
    uint64 public constant RESOLUTION_WINDOW = SeasonalSettlementCalendar.RESOLUTION_WINDOW;

    bytes32 public immutable pinnedScriptHash;
    uint64 public immutable settlementNotBefore;
    uint64 public immutable sourceDeadline;

    Phase public override phase;

    struct Post {
        uint256 indexMilliMm;
        bytes32 decemberHash;
        bytes32 januaryHash;
        bytes32 februaryHash;
        bytes32 sourceFileHash;
        uint64 postedAt;
    }

    Post private _post;

    address public lastChallenger;
    bytes32 public objectionHash;
    uint64 public challengedAt;
    bool public corrected;
    uint8 public correctionCount;
    bool public dissentUnaccepted;

    uint256 public dissentIndexMilliMm;
    bytes32 public dissentDecemberHash;
    bytes32 public dissentJanuaryHash;
    bytes32 public dissentFebruaryHash;
    bytes32 public dissentSourceFileHash;

    error ZeroAddress();
    error ZeroHash();
    error DuplicateMonthHash();
    error SettlementNotInFuture(uint64 settlementNotBefore_, uint64 now_);
    error SourceGraceTooShort(uint64 sourceDeadline_, uint64 minDeadline);
    error NotAwaiting();
    error TooEarly(uint64 now_, uint64 opensAt);
    error SourceClosed(uint64 now_, uint64 deadline);
    error NotPosted();
    error DisputeWindowClosed();
    error DisputeWindowOpen();
    error NotChallenged();
    error NoDissent();
    error ResolutionWindowClosed();
    error ResolutionWindowOpen();
    error SourceStillOpen(uint64 now_, uint64 deadline);
    error NotChallenger();
    error ChallengerCannotReopen();
    error CorrectionAlreadyUsed();

    event FinalPosted(
        uint256 indexMilliMm,
        bytes32 sourceFileHash,
        bytes32 scriptHash,
        bytes32 decemberHash,
        bytes32 januaryHash,
        bytes32 februaryHash,
        uint64 postedAt
    );
    event Challenged(address indexed challenger, bytes32 objectionHash, uint64 challengedAt);
    event ReproductionSubmitted(
        address indexed challenger, uint256 indexMilliMm, bytes32 sourceFileHash, bool matchesKeeper
    );
    event CorrectionAccepted(uint256 indexMilliMm, bytes32 sourceFileHash, uint64 postedAt);
    event ChallengeLapsed(uint64 lapsedAt);
    event DissentExpired(uint256 keptIndexMilliMm, uint256 dissentIndexMilliMm);
    event Finalized(uint256 indexMilliMm, bytes32 sourceFileHash, bytes32 scriptHash);
    event SourceExpired(uint64 expiredAt);

    constructor(
        address admin,
        address keeper,
        bytes32 pinnedScriptHash_,
        uint64 settlementNotBefore_,
        uint64 sourceDeadline_
    ) {
        if (admin == address(0) || keeper == address(0)) revert ZeroAddress();
        if (pinnedScriptHash_ == bytes32(0)) revert ZeroHash();
        uint64 now_ = uint64(block.timestamp);
        if (settlementNotBefore_ <= now_) revert SettlementNotInFuture(settlementNotBefore_, now_);
        uint64 minDeadline = settlementNotBefore_ + SeasonalSettlementCalendar.MIN_SOURCE_GRACE;
        if (sourceDeadline_ < minDeadline) revert SourceGraceTooShort(sourceDeadline_, minDeadline);

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(KEEPER_ROLE, keeper);
        pinnedScriptHash = pinnedScriptHash_;
        settlementNotBefore = settlementNotBefore_;
        sourceDeadline = sourceDeadline_;
    }

    function medBoxId() external pure returns (bytes32) {
        return SeasonalSettlementCalendar.MED_BOX_ID;
    }

    function settlement() external view returns (Settlement memory) {
        return Settlement({
            indexMilliMm: _post.indexMilliMm,
            decemberHash: _post.decemberHash,
            januaryHash: _post.januaryHash,
            februaryHash: _post.februaryHash,
            sourceFileHash: _post.sourceFileHash,
            scriptHash: pinnedScriptHash,
            postedAt: _post.postedAt,
            finalized: phase == Phase.Final
        });
    }

    /// @notice Post the CHIRPS v3.0 final index. Rejects anything before the
    ///         settlement date and anything on or after the source deadline.
    function postFinal(
        uint256 indexMilliMm,
        bytes32 decemberHash,
        bytes32 januaryHash,
        bytes32 februaryHash
    ) external onlyRole(KEEPER_ROLE) {
        if (phase != Phase.AwaitingFinal) revert NotAwaiting();
        uint64 now_ = uint64(block.timestamp);
        if (now_ < settlementNotBefore) revert TooEarly(now_, settlementNotBefore);
        if (now_ >= sourceDeadline) revert SourceClosed(now_, sourceDeadline);

        bytes32 sourceFileHash = _sourceHash(decemberHash, januaryHash, februaryHash);
        _post = Post({
            indexMilliMm: indexMilliMm,
            decemberHash: decemberHash,
            januaryHash: januaryHash,
            februaryHash: februaryHash,
            sourceFileHash: sourceFileHash,
            postedAt: now_
        });
        phase = Phase.Posted;
        emit FinalPosted(indexMilliMm, sourceFileHash, pinnedScriptHash, decemberHash, januaryHash, februaryHash, now_);
    }

    /// @notice One correction, equal to the challenger's reproduction, then a new dispute window.
    function acceptCorrection() external onlyRole(KEEPER_ROLE) {
        if (phase != Phase.ChallengedWithDissent) revert NoDissent();
        if (correctionCount != 0) revert CorrectionAlreadyUsed();
        if (block.timestamp > challengedAt + RESOLUTION_WINDOW) revert ResolutionWindowClosed();

        _post = Post({
            indexMilliMm: dissentIndexMilliMm,
            decemberHash: dissentDecemberHash,
            januaryHash: dissentJanuaryHash,
            februaryHash: dissentFebruaryHash,
            sourceFileHash: dissentSourceFileHash,
            postedAt: uint64(block.timestamp)
        });
        correctionCount = 1;
        corrected = true;
        phase = Phase.Posted;
        emit CorrectionAccepted(_post.indexMilliMm, _post.sourceFileHash, _post.postedAt);
    }

    function openChallenge(
        address challenger,
        bytes32 objectionHash_
    ) external onlyRole(COVER_ROLE) {
        if (challenger == address(0)) revert ZeroAddress();
        if (objectionHash_ == bytes32(0)) revert ZeroHash();
        if (phase != Phase.Posted) revert NotPosted();
        if (block.timestamp >= _post.postedAt + DISPUTE_WINDOW) revert DisputeWindowClosed();
        if (corrected && challenger == lastChallenger) revert ChallengerCannotReopen();

        phase = Phase.Challenged;
        lastChallenger = challenger;
        objectionHash = objectionHash_;
        challengedAt = uint64(block.timestamp);
        emit Challenged(challenger, objectionHash_, challengedAt);
    }

    function submitReproduction(
        address challenger,
        uint256 indexMilliMm,
        bytes32 decemberHash,
        bytes32 januaryHash,
        bytes32 februaryHash
    ) external onlyRole(COVER_ROLE) {
        if (phase != Phase.Challenged && phase != Phase.ChallengedWithDissent) revert NotChallenged();
        if (challenger != lastChallenger) revert NotChallenger();
        if (block.timestamp > challengedAt + RESOLUTION_WINDOW) revert ResolutionWindowClosed();

        bytes32 sourceFileHash = _sourceHash(decemberHash, januaryHash, februaryHash);
        bool matches = indexMilliMm == _post.indexMilliMm && decemberHash == _post.decemberHash
            && januaryHash == _post.januaryHash && februaryHash == _post.februaryHash;
        emit ReproductionSubmitted(challenger, indexMilliMm, sourceFileHash, matches);
        if (matches) {
            _finalize();
            return;
        }

        dissentIndexMilliMm = indexMilliMm;
        dissentDecemberHash = decemberHash;
        dissentJanuaryHash = januaryHash;
        dissentFebruaryHash = februaryHash;
        dissentSourceFileHash = sourceFileHash;
        phase = Phase.ChallengedWithDissent;
    }

    function finalizeUnchallenged() external {
        if (phase != Phase.Posted) revert NotPosted();
        if (block.timestamp < _post.postedAt + DISPUTE_WINDOW) revert DisputeWindowOpen();
        _finalize();
    }

    function lapseChallenge() external {
        if (phase != Phase.Challenged) revert NotChallenged();
        if (block.timestamp <= challengedAt + RESOLUTION_WINDOW) revert ResolutionWindowOpen();
        _finalize();
        emit ChallengeLapsed(uint64(block.timestamp));
    }

    function expireDissent() external {
        if (phase != Phase.ChallengedWithDissent) revert NoDissent();
        if (block.timestamp <= challengedAt + RESOLUTION_WINDOW) revert ResolutionWindowOpen();
        dissentUnaccepted = true;
        uint256 kept = _post.indexMilliMm;
        _finalize();
        emit DissentExpired(kept, dissentIndexMilliMm);
    }

    function markSourceExpired() external {
        if (phase != Phase.AwaitingFinal) revert NotAwaiting();
        uint64 now_ = uint64(block.timestamp);
        if (now_ < sourceDeadline) revert SourceStillOpen(now_, sourceDeadline);
        phase = Phase.ExpiredUnposted;
        emit SourceExpired(now_);
    }

    function _finalize() private {
        phase = Phase.Final;
        emit Finalized(_post.indexMilliMm, _post.sourceFileHash, pinnedScriptHash);
    }

    function _sourceHash(
        bytes32 decemberHash,
        bytes32 januaryHash,
        bytes32 februaryHash
    ) private pure returns (bytes32) {
        if (decemberHash == bytes32(0) || januaryHash == bytes32(0) || februaryHash == bytes32(0)) {
            revert ZeroHash();
        }
        if (decemberHash == januaryHash || decemberHash == februaryHash || januaryHash == februaryHash) {
            revert DuplicateMonthHash();
        }
        return keccak256(abi.encode(decemberHash, januaryHash, februaryHash));
    }
}
