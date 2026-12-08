// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

/// @title CivilTime — proleptic Gregorian day counts used to freeze the climatology window
/// @notice Howard Hinnant's public-domain `days_from_civil`. Only March 1 is exposed.
///         1970-03-01 is unix 5_097_600. Years outside 1970–2100 revert.
library CivilTime {
    error BadYear(uint256 year);

    function march1Utc(
        uint256 year
    ) internal pure returns (uint64) {
        if (year < 1970 || year > 2100) revert BadYear(year);
        return uint64(_daysFromCivil(year, 3, 1) * 1 days);
    }

    /// @dev Days since 1970-01-01. Month is 1–12, day is 1–31. Not a full validator.
    ///      Era math is exact integer division (400-year Gregorian cycles), not a
    ///      truncated price. Slither's divide-before-multiply detector does not
    ///      apply. `yoe = y % 400` avoids one of the two sites.
    function _daysFromCivil(
        uint256 year,
        uint256 month,
        uint256 day
    ) private pure returns (uint256) {
        uint256 y = month <= 2 ? year - 1 : year;
        uint256 era = y / 400;
        uint256 yoe = y % 400;
        uint256 monthFromMarch = month > 2 ? month - 3 : month + 9;
        uint256 doy = (153 * monthFromMarch + 2) / 5 + day - 1;
        uint256 doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
        // slither-disable-next-line divide-before-multiply
        return era * 146_097 + doe - 719_468;
    }
}

/// @title SeasonalSettlementCalendar — dates and rules frozen on 8 Dec 2026
/// @notice Normative constants for the DJF 2026-27 demonstration and for every
///         later season that uses the same settlement rules. The prose spec is
///         `docs/SETTLEMENT-SPEC.md`.
library SeasonalSettlementCalendar {
    /// @dev 2026-11-30 23:59:59 UTC. Paper close of the demonstration. Not the general rule.
    uint64 internal constant DEMO_SUBSCRIPTION_CLOSES_AT = 1_796_083_199;
    /// @dev 2026-12-01 00:00:00 UTC. DJF 2026-27 starts.
    uint64 internal constant DEMO_SEASON_STARTS_AT = 1_796_083_200;
    /// @dev 2026-12-31 23:59:59 UTC. Last moment to record the paper subscription on-chain.
    uint64 internal constant DEMO_PAPER_RECORD_DEADLINE = 1_798_761_599;
    /// @dev 2027-04-15 00:00:00 UTC. No settlement post before this instant.
    uint64 internal constant DEMO_SETTLEMENT_NOT_BEFORE = 1_807_747_200;
    /// @dev 2027-05-30 00:00:00 UTC. No final posted by then → premium refund.
    uint64 internal constant DEMO_SOURCE_DEADLINE = 1_811_635_200;

    /// @dev General rule: subscription closes at least this long before `seasonStartsAt`.
    uint64 internal constant SUBSCRIPTION_LEAD = 30 days;
    /// @dev Settlement cannot open before the DJF season has ended (1 Dec + 90 days = 1 Mar).
    uint64 internal constant MIN_SEASON_TO_SETTLEMENT = 90 days;
    /// @dev After the earliest settlement instant, wait this long before a missing source refunds.
    uint64 internal constant MIN_SOURCE_GRACE = 45 days;
    uint64 internal constant DISPUTE_WINDOW = 14 days;
    uint64 internal constant RESOLUTION_WINDOW = 14 days;

    uint16 internal constant PERCENTILE_20_BPS = 2000;
    uint16 internal constant PERCENTILE_33_BPS = 3300;
    uint16 internal constant DEMO_PREMIUM_BPS = 2000;
    uint16 internal constant MAX_PREMIUM_BPS = 5000;
    uint16 internal constant CLIMATOLOGY_FIRST_FEBRUARY_YEAR = 1982;
    uint16 internal constant DEMO_CLIMATOLOGY_LAST_FEBRUARY_YEAR = 2026;

    /// @dev 10 aUSD, 6 decimals. Rejects dust covers.
    uint256 internal constant MIN_SUM_ASSURED = 10e6;

    /// @dev Identity of the CHIRPS v3.0 final grid. The string is normative in the spec.
    ///      7200 x 2400, 60S-60N. Not the v2.0 50S-50N grid.
    bytes32 internal constant MED_BOX_ID = keccak256(
        "MED[N45,W-10,S30,E40]|CHIRPS-3.0-final|EPSG:4326|0.05deg|N60-S60|7200x2400|center|nodata=-9999|unweighted-mean|DJF-sum|mm"
    );
}
