// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";

import {ChirpsSeasonOracle} from "../../src/insurance/ChirpsSeasonOracle.sol";
import {CivilTime, SeasonalSettlementCalendar} from "../../src/insurance/SeasonalSettlementCalendar.sol";
import {IChirpsSeasonOracle} from "../../src/interfaces/IChirpsSeasonOracle.sol";
import {SeasonalDroughtCover} from "../../src/insurance/SeasonalDroughtCover.sol";
import {SepoliaDemoToken} from "../../src/insurance/SepoliaDemoToken.sol";

contract CivilTimeHarness {
    function march1(
        uint256 year
    ) external pure returns (uint64) {
        return CivilTime.march1Utc(year);
    }
}

contract CivilTimeTest is Test {
    function test_march1_knownUnixTimes() public pure {
        assertEq(CivilTime.march1Utc(1970), 5_097_600);
        assertEq(CivilTime.march1Utc(2024), 1_709_251_200);
        assertEq(CivilTime.march1Utc(2026), 1_772_323_200);
        assertEq(CivilTime.march1Utc(2027), 1_803_859_200);
    }

    function test_march1_rejectsYearOutOfRange() public {
        CivilTimeHarness harness = new CivilTimeHarness();
        vm.expectRevert(abi.encodeWithSelector(CivilTime.BadYear.selector, uint256(1969)));
        harness.march1(1969);
    }

    function test_medBoxId_isTheSpecString() public pure {
        assertEq(
            SeasonalSettlementCalendar.MED_BOX_ID,
            keccak256(
                "MED[N45,W-10,S30,E40]|CHIRPS-3.0-final|EPSG:4326|0.05deg|N60-S60|7200x2400|center|nodata=-9999|unweighted-mean|DJF-sum|mm"
            )
        );
    }
}

contract SeasonalFixture is Test {
    uint256 internal constant THRESHOLD = 100_000;
    uint256 internal constant SUM = 100e6;
    bytes32 internal constant SCRIPT = keccak256("predictor/scripts/med_index_pricing.py");
    bytes32 internal constant CLIM = keccak256("climatology-table-fixture");
    bytes32 internal constant DEC = keccak256("2026.12");
    bytes32 internal constant JAN = keccak256("2027.01");
    bytes32 internal constant FEB = keccak256("2027.02");
    bytes32 internal constant DEC_ALT = keccak256("2026.12.alt");
    bytes32 internal constant JAN_ALT = keccak256("2027.01.alt");
    bytes32 internal constant FEB_ALT = keccak256("2027.02.alt");

    SepoliaDemoToken internal token;
    ChirpsSeasonOracle internal oracle;
    SeasonalDroughtCover internal cover;

    address internal admin = makeAddr("admin");
    address internal keeper = makeAddr("keeper");
    address internal alice = makeAddr("alice");
    address internal bob = makeAddr("bob");

    function _paperTerms(
        uint16 percentileBps
    ) internal pure returns (SeasonalDroughtCover.SeasonTerms memory) {
        return SeasonalDroughtCover.SeasonTerms({
            subscriptionClosesAt: SeasonalSettlementCalendar.DEMO_SUBSCRIPTION_CLOSES_AT,
            seasonStartsAt: SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT,
            paperRecordDeadline: SeasonalSettlementCalendar.DEMO_PAPER_RECORD_DEADLINE,
            paperRetroactive: true,
            thresholdMilliMm: THRESHOLD,
            percentileBps: percentileBps,
            climatologyHash: CLIM,
            premiumBps: SeasonalSettlementCalendar.DEMO_PREMIUM_BPS,
            climatologyLastFebruaryYear: SeasonalSettlementCalendar.DEMO_CLIMATOLOGY_LAST_FEBRUARY_YEAR
        });
    }

    function _liveTerms() internal pure returns (SeasonalDroughtCover.SeasonTerms memory terms) {
        terms = _paperTerms(SeasonalSettlementCalendar.PERCENTILE_20_BPS);
        terms.paperRetroactive = false;
        terms.paperRecordDeadline = 0;
        terms.subscriptionClosesAt =
            SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT - SeasonalSettlementCalendar.SUBSCRIPTION_LEAD;
    }

    function _deploy(
        SeasonalDroughtCover.SeasonTerms memory terms
    ) internal {
        token = new SepoliaDemoToken(admin);
        oracle = new ChirpsSeasonOracle(
            admin,
            keeper,
            SCRIPT,
            SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE,
            SeasonalSettlementCalendar.DEMO_SOURCE_DEADLINE
        );
        cover = new SeasonalDroughtCover(admin, address(token), address(oracle), terms);
        bytes32 coverRole = oracle.COVER_ROLE();
        vm.prank(admin);
        oracle.grantRole(coverRole, address(cover));
    }

    function _seed(
        address subscriber
    ) internal {
        vm.startPrank(admin);
        token.mint(admin, 1_000_000e6);
        token.approve(address(cover), type(uint256).max);
        cover.depositCapital(1_000_000e6);
        token.mint(subscriber, 1_000_000e6);
        vm.stopPrank();
        vm.prank(subscriber);
        token.approve(address(cover), type(uint256).max);
    }

    function _post(
        uint256 index
    ) internal {
        vm.warp(SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE);
        vm.prank(keeper);
        oracle.postFinal(index, DEC, JAN, FEB);
    }
}

/// @dev Deployment clock is 8 Dec 2026, after the paper close and before the record deadline.
contract PaperDemoTest is SeasonalFixture {
    function setUp() public {
        vm.warp(SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT + 7 days);
        _deploy(_paperTerms(SeasonalSettlementCalendar.PERCENTILE_20_BPS));
        _seed(alice);
    }

    function test_paperRecord_stampsRetroactiveClose_andRejectsLiveSubscribe() public {
        uint256 before = token.balanceOf(alice);
        vm.prank(admin);
        bytes32 id = cover.registerPaperCover(alice, SUM);
        SeasonalDroughtCover.Cover memory stored = cover.getCover(id);

        assertEq(stored.subscribedAt, SeasonalSettlementCalendar.DEMO_SUBSCRIPTION_CLOSES_AT);
        assertEq(stored.recordedAt, uint64(block.timestamp));
        assertEq(before - token.balanceOf(alice), 20e6);
        assertEq(cover.quote(SUM), 20e6);
        assertTrue(cover.paperRetroactive());

        vm.prank(alice);
        vm.expectRevert(SeasonalDroughtCover.PaperSeasonIsRecordOnly.selector);
        cover.subscribe(SUM);

        vm.prank(alice);
        vm.expectRevert();
        cover.registerPaperCover(alice, SUM);
    }

    function test_thresholdCommitment_bindsValuePercentileAndClimatology() public view {
        bytes32 expected = keccak256(
            abi.encode(
                THRESHOLD,
                SeasonalSettlementCalendar.PERCENTILE_20_BPS,
                CLIM,
                SeasonalSettlementCalendar.CLIMATOLOGY_FIRST_FEBRUARY_YEAR,
                SeasonalSettlementCalendar.DEMO_CLIMATOLOGY_LAST_FEBRUARY_YEAR
            )
        );
        assertEq(cover.thresholdCommitment(), expected);
        assertEq(cover.thresholdMilliMm(), THRESHOLD);
        assertEq(oracle.medBoxId(), SeasonalSettlementCalendar.MED_BOX_ID);
        assertEq(oracle.pinnedScriptHash(), SCRIPT);
        assertEq(token.decimals(), 6);
    }

    function test_settle_triggered_atThreshold() public {
        vm.prank(admin);
        bytes32 id = cover.registerPaperCover(alice, SUM);
        _post(THRESHOLD);

        IChirpsSeasonOracle.Settlement memory posted = oracle.settlement();
        assertFalse(posted.finalized);
        assertEq(posted.sourceFileHash, keccak256(abi.encode(DEC, JAN, FEB)));
        assertEq(posted.scriptHash, SCRIPT);

        uint64 postedAt = posted.postedAt;
        vm.warp(postedAt + 14 days - 1);
        vm.expectRevert(ChirpsSeasonOracle.DisputeWindowOpen.selector);
        cover.settleCover(id);

        uint256 before = token.balanceOf(alice);
        vm.warp(postedAt + 14 days);
        cover.settleCover(id);

        assertEq(uint8(cover.getCover(id).state), uint8(SeasonalDroughtCover.CoverState.Triggered));
        assertEq(token.balanceOf(alice) - before, SUM);
        assertEq(uint8(oracle.phase()), uint8(IChirpsSeasonOracle.Phase.Final));
    }

    function test_settle_notTriggered_aboveThreshold_keepsPremium() public {
        vm.prank(admin);
        bytes32 id = cover.registerPaperCover(alice, SUM);
        uint256 poolBefore = token.balanceOf(address(cover));
        _post(THRESHOLD + 1);
        vm.warp(block.timestamp + 14 days);

        uint256 aliceBefore = token.balanceOf(alice);
        cover.settleCover(id);

        assertEq(uint8(cover.getCover(id).state), uint8(SeasonalDroughtCover.CoverState.NotTriggered));
        assertEq(token.balanceOf(alice), aliceBefore);
        assertEq(token.balanceOf(address(cover)), poolBefore);
        assertEq(cover.activeReserved(), 0);
    }

    function test_twoCovers_bothPayWhenTriggered() public {
        vm.prank(admin);
        token.mint(bob, 1_000_000e6);
        vm.prank(bob);
        token.approve(address(cover), type(uint256).max);

        vm.startPrank(admin);
        bytes32 aliceId = cover.registerPaperCover(alice, SUM);
        bytes32 bobId = cover.registerPaperCover(bob, SUM);
        vm.stopPrank();

        _post(1);
        vm.warp(block.timestamp + 14 days);
        cover.settleCover(aliceId);
        cover.settleCover(bobId);

        assertEq(uint8(cover.getCover(aliceId).state), uint8(SeasonalDroughtCover.CoverState.Triggered));
        assertEq(uint8(cover.getCover(bobId).state), uint8(SeasonalDroughtCover.CoverState.Triggered));
    }

    function test_challenge_emptyLapse_thenOriginalSettles() public {
        vm.prank(admin);
        bytes32 id = cover.registerPaperCover(alice, SUM);
        _post(THRESHOLD);

        vm.prank(alice);
        cover.challenge(id, keccak256("objection-without-a-number"));
        vm.expectRevert(ChirpsSeasonOracle.ResolutionWindowOpen.selector);
        cover.settleCover(id);

        vm.warp(block.timestamp + 14 days);
        vm.expectRevert(ChirpsSeasonOracle.ResolutionWindowOpen.selector);
        cover.settleCover(id);

        vm.warp(block.timestamp + 1);
        uint256 before = token.balanceOf(alice);
        cover.settleCover(id);
        assertEq(token.balanceOf(alice) - before, SUM);
    }

    function test_challenge_matchingReproduction_finalizesImmediately() public {
        vm.prank(admin);
        bytes32 id = cover.registerPaperCover(alice, SUM);
        _post(THRESHOLD);
        vm.prank(alice);
        cover.challenge(id, keccak256("checking-the-same-files"));
        vm.prank(alice);
        cover.submitReproduction(THRESHOLD, DEC, JAN, FEB);

        assertEq(uint8(oracle.phase()), uint8(IChirpsSeasonOracle.Phase.Final));
        cover.settleCover(id);
        assertEq(uint8(cover.getCover(id).state), uint8(SeasonalDroughtCover.CoverState.Triggered));
    }

    function test_challenge_unacceptedDissent_originalStands() public {
        vm.prank(admin);
        bytes32 id = cover.registerPaperCover(alice, SUM);
        _post(THRESHOLD);
        vm.prank(alice);
        cover.challenge(id, keccak256("I recomputed a wetter index"));
        vm.prank(alice);
        cover.submitReproduction(THRESHOLD + 50_000, DEC_ALT, JAN_ALT, FEB_ALT);

        assertEq(uint8(oracle.phase()), uint8(IChirpsSeasonOracle.Phase.ChallengedWithDissent));
        vm.warp(block.timestamp + 14 days + 1);
        uint256 before = token.balanceOf(alice);
        cover.settleCover(id);

        assertTrue(oracle.dissentUnaccepted());
        assertEq(oracle.dissentIndexMilliMm(), THRESHOLD + 50_000);
        assertEq(token.balanceOf(alice) - before, SUM);
        assertEq(uint8(cover.getCover(id).state), uint8(SeasonalDroughtCover.CoverState.Triggered));
    }

    function test_challenge_acceptedCorrection_paysOnTheNewIndex() public {
        vm.prank(admin);
        token.mint(bob, 1_000_000e6);
        vm.prank(bob);
        token.approve(address(cover), type(uint256).max);
        vm.prank(admin);
        bytes32 aliceId = cover.registerPaperCover(alice, SUM);
        vm.prank(admin);
        bytes32 bobId = cover.registerPaperCover(bob, SUM);

        _post(THRESHOLD);
        vm.prank(alice);
        cover.challenge(aliceId, keccak256("keeper used the wrong file"));
        vm.prank(alice);
        cover.submitReproduction(THRESHOLD + 1, DEC_ALT, JAN_ALT, FEB_ALT);
        vm.prank(keeper);
        oracle.acceptCorrection();

        vm.prank(alice);
        vm.expectRevert(ChirpsSeasonOracle.ChallengerCannotReopen.selector);
        cover.challenge(aliceId, keccak256("second bite"));

        vm.prank(bob);
        cover.challenge(bobId, keccak256("bob objects to the correction"));
        vm.prank(bob);
        cover.submitReproduction(THRESHOLD + 2, keccak256("dec-2"), keccak256("jan-2"), keccak256("feb-2"));
        vm.prank(keeper);
        vm.expectRevert(ChirpsSeasonOracle.CorrectionAlreadyUsed.selector);
        oracle.acceptCorrection();

        vm.warp(block.timestamp + 14 days + 1);
        uint256 before = token.balanceOf(alice);
        cover.settleCover(aliceId);
        cover.settleCover(bobId);
        assertEq(token.balanceOf(alice), before);
        assertEq(uint8(cover.getCover(aliceId).state), uint8(SeasonalDroughtCover.CoverState.NotTriggered));
        assertEq(uint8(cover.getCover(bobId).state), uint8(SeasonalDroughtCover.CoverState.NotTriggered));
    }

    function test_nonHolder_cannotChallenge() public {
        vm.prank(admin);
        bytes32 id = cover.registerPaperCover(alice, SUM);
        _post(THRESHOLD);
        vm.prank(bob);
        vm.expectRevert(abi.encodeWithSelector(SeasonalDroughtCover.NotSubscriber.selector, id));
        cover.challenge(id, keccak256("bob has no cover"));
    }

    function test_lateSource_refundsPremium_andBlocksThePost() public {
        vm.prank(admin);
        bytes32 id = cover.registerPaperCover(alice, SUM);
        uint256 premiumPaid = 20e6;

        vm.warp(SeasonalSettlementCalendar.DEMO_SOURCE_DEADLINE - 1);
        vm.expectRevert();
        cover.refundCover(id);

        vm.warp(SeasonalSettlementCalendar.DEMO_SOURCE_DEADLINE);
        vm.prank(keeper);
        vm.expectRevert();
        oracle.postFinal(THRESHOLD, DEC, JAN, FEB);

        uint256 before = token.balanceOf(alice);
        cover.refundCover(id);
        assertEq(token.balanceOf(alice) - before, premiumPaid);
        assertEq(uint8(cover.getCover(id).state), uint8(SeasonalDroughtCover.CoverState.Refunded));
        assertEq(uint8(oracle.phase()), uint8(IChirpsSeasonOracle.Phase.ExpiredUnposted));

        vm.expectRevert(abi.encodeWithSelector(SeasonalDroughtCover.CoverNotActive.selector, id));
        cover.refundCover(id);
    }

    function test_postBeforeSettlementDate_reverts() public {
        vm.prank(keeper);
        vm.expectRevert();
        oracle.postFinal(THRESHOLD, DEC, JAN, FEB);
    }

    function test_duplicateMonthHash_reverts() public {
        vm.warp(SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE);
        vm.prank(keeper);
        vm.expectRevert(ChirpsSeasonOracle.DuplicateMonthHash.selector);
        oracle.postFinal(THRESHOLD, DEC, DEC, FEB);
    }

    function test_stranger_cannotPost() public {
        vm.warp(SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE);
        vm.prank(alice);
        vm.expectRevert();
        oracle.postFinal(THRESHOLD, DEC, JAN, FEB);
    }

    function test_reserve_blocksWithdrawingTheSumAssured_andRejectsUnfundedCover() public {
        vm.prank(admin);
        cover.registerPaperCover(alice, SUM);
        uint256 surplus = token.balanceOf(address(cover)) - cover.activeReserved();
        vm.prank(admin);
        vm.expectRevert();
        cover.withdrawSurplus(admin, surplus + 1);
        vm.prank(admin);
        cover.withdrawSurplus(admin, surplus);
        assertEq(token.balanceOf(address(cover)), cover.activeReserved());

        SepoliaDemoToken bare = new SepoliaDemoToken(admin);
        vm.warp(SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT + 7 days);
        ChirpsSeasonOracle bareOracle = new ChirpsSeasonOracle(
            admin,
            keeper,
            SCRIPT,
            SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE,
            SeasonalSettlementCalendar.DEMO_SOURCE_DEADLINE
        );
        SeasonalDroughtCover bareCover =
            new SeasonalDroughtCover(admin, address(bare), address(bareOracle), _paperTerms(2000));
        vm.prank(admin);
        bare.mint(alice, SUM);
        vm.prank(alice);
        bare.approve(address(bareCover), type(uint256).max);
        vm.prank(admin);
        vm.expectRevert();
        bareCover.registerPaperCover(alice, SUM);
    }

    function test_demoToken_onlyOwnerMints() public {
        vm.prank(alice);
        vm.expectRevert();
        token.mint(alice, 1);
    }
}

contract LiveSeasonTest is SeasonalFixture {
    function setUp() public {
        uint64 closeAt = SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT - SeasonalSettlementCalendar.SUBSCRIPTION_LEAD;
        vm.warp(closeAt - 31 days);
        _deploy(_liveTerms());
        _seed(alice);
    }

    function test_subscribe_closesThirtyDaysBeforeSeason_andSettlesNotTriggered() public {
        uint64 closeAt = SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT - SeasonalSettlementCalendar.SUBSCRIPTION_LEAD;
        assertEq(cover.subscriptionClosesAt(), closeAt);
        assertFalse(cover.paperRetroactive());

        vm.warp(closeAt + 1);
        vm.prank(alice);
        vm.expectRevert();
        cover.subscribe(SUM);

        vm.warp(closeAt);
        vm.prank(alice);
        bytes32 id = cover.subscribe(SUM);
        assertEq(cover.getCover(id).subscribedAt, closeAt);
        assertEq(cover.getCover(id).recordedAt, closeAt);

        vm.prank(admin);
        vm.expectRevert(SeasonalDroughtCover.NotPaperSeason.selector);
        cover.registerPaperCover(alice, SUM);

        _post(THRESHOLD + 1);
        vm.warp(block.timestamp + 14 days);
        uint256 before = token.balanceOf(alice);
        cover.settleCover(id);
        assertEq(token.balanceOf(alice), before);
        assertEq(uint8(cover.getCover(id).state), uint8(SeasonalDroughtCover.CoverState.NotTriggered));
    }
}

contract ParameterRejectionTest is SeasonalFixture {
    function test_percentile33_deploysAsItsOwnCommitment() public {
        vm.warp(SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT + 7 days);
        _deploy(_paperTerms(SeasonalSettlementCalendar.PERCENTILE_33_BPS));
        assertEq(cover.percentileBps(), 3300);
        assertTrue(
            cover.thresholdCommitment()
                != keccak256(
                    abi.encode(
                        THRESHOLD,
                        SeasonalSettlementCalendar.PERCENTILE_20_BPS,
                        CLIM,
                        SeasonalSettlementCalendar.CLIMATOLOGY_FIRST_FEBRUARY_YEAR,
                        SeasonalSettlementCalendar.DEMO_CLIMATOLOGY_LAST_FEBRUARY_YEAR
                    )
                )
        );
    }

    function test_rejectsUnsupportedPercentile_andShortLead_andWrongClimatologyYear() public {
        vm.warp(SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT + 7 days);
        token = new SepoliaDemoToken(admin);
        oracle = new ChirpsSeasonOracle(
            admin,
            keeper,
            SCRIPT,
            SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE,
            SeasonalSettlementCalendar.DEMO_SOURCE_DEADLINE
        );

        SeasonalDroughtCover.SeasonTerms memory badPercentile = _paperTerms(2500);
        vm.expectRevert(abi.encodeWithSelector(SeasonalDroughtCover.PercentileNotSupported.selector, uint16(2500)));
        new SeasonalDroughtCover(admin, address(token), address(oracle), badPercentile);

        SeasonalDroughtCover.SeasonTerms memory missed = _paperTerms(2000);
        missed.climatologyLastFebruaryYear = 2025;
        vm.expectRevert(
            abi.encodeWithSelector(SeasonalDroughtCover.ClimatologyMissesLastFebruary.selector, uint16(2025))
        );
        new SeasonalDroughtCover(admin, address(token), address(oracle), missed);

        SeasonalDroughtCover.SeasonTerms memory openFeb = _paperTerms(2000);
        openFeb.climatologyLastFebruaryYear = 2027;
        vm.expectRevert(
            abi.encodeWithSelector(SeasonalDroughtCover.ClimatologyIncludesOpenFebruary.selector, uint16(2027))
        );
        new SeasonalDroughtCover(admin, address(token), address(oracle), openFeb);

        vm.warp(SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT - 40 days);
        SeasonalDroughtCover.SeasonTerms memory shortLead = _liveTerms();
        shortLead.subscriptionClosesAt = SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT - 29 days;
        vm.expectRevert();
        new SeasonalDroughtCover(admin, address(token), address(oracle), shortLead);
    }

    function test_paperFlag_cannotOpenAFutureClose_andLiveCannotOpenAfterClose() public {
        vm.warp(SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT - 40 days);
        token = new SepoliaDemoToken(admin);
        oracle = new ChirpsSeasonOracle(
            admin,
            keeper,
            SCRIPT,
            SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE,
            SeasonalSettlementCalendar.DEMO_SOURCE_DEADLINE
        );
        vm.expectRevert();
        new SeasonalDroughtCover(admin, address(token), address(oracle), _paperTerms(2000));

        vm.warp(SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT + 7 days);
        vm.expectRevert();
        new SeasonalDroughtCover(admin, address(token), address(oracle), _liveTerms());
    }

    function test_oracle_rejectsShortGrace_andPastSettlement() public {
        vm.expectRevert();
        new ChirpsSeasonOracle(
            admin,
            keeper,
            SCRIPT,
            SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE,
            SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE + 44 days
        );

        vm.warp(SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE);
        vm.expectRevert();
        new ChirpsSeasonOracle(
            admin,
            keeper,
            SCRIPT,
            SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE,
            SeasonalSettlementCalendar.DEMO_SOURCE_DEADLINE
        );
    }
}
