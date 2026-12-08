// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

import {Script, console2} from "forge-std/Script.sol";

import {ChirpsSeasonOracle} from "../src/insurance/ChirpsSeasonOracle.sol";
import {SeasonalDroughtCover} from "../src/insurance/SeasonalDroughtCover.sol";
import {SeasonalSettlementCalendar} from "../src/insurance/SeasonalSettlementCalendar.sol";
import {SepoliaDemoToken} from "../src/insurance/SepoliaDemoToken.sol";

/// @title  DeploySeasonalDroughtDemo — Arbitrum Sepolia only, no mainnet, no secret in the file
/// @notice Deploys aUSD (not USDC), the CHIRPS season oracle, and the DJF 2026-27
///         paper-retroactive cover. Does not fetch a private key. The signer is
///         whatever Foundry is given on the CLI (`--ledger` or `--private-key`).
///
///         Required env (none of these are secrets):
///           ADMIN_ADDRESS          EOA that will own the token and the cover
///           THRESHOLD_MILLI_MM     rounded 20th (or 33rd) percentile from
///                                  predictor/scripts/med_index_pricing.py
///           CLIMATOLOGY_HASH       keccak256 of that script's climatology file
///           PINNED_SCRIPT_HASH     keccak256 of that script file's raw bytes
///         Optional env:
///           KEEPER_ADDRESS         defaults to ADMIN_ADDRESS
///           PERCENTILE_BPS         2000 (default) or 3300
///           PREMIUM_BPS            defaults to 2000, a placeholder rate, not an actuarial price
///
///         This script reverts unless `block.chainid` is 421614 (Arbitrum Sepolia).
///         It was not broadcast by the change that added it.
contract DeploySeasonalDroughtDemo is Script {
    function run() external returns (SepoliaDemoToken token, ChirpsSeasonOracle oracle, SeasonalDroughtCover cover) {
        if (block.chainid != 421_614) {
            revert("DeploySeasonalDroughtDemo: Arbitrum Sepolia only (chainid 421614)");
        }

        address admin = vm.envAddress("ADMIN_ADDRESS");
        address keeper = vm.envOr("KEEPER_ADDRESS", admin);
        uint256 threshold = vm.envUint("THRESHOLD_MILLI_MM");
        bytes32 climatologyHash = vm.envBytes32("CLIMATOLOGY_HASH");
        bytes32 scriptHash = vm.envBytes32("PINNED_SCRIPT_HASH");
        uint256 percentileRaw = vm.envOr("PERCENTILE_BPS", uint256(SeasonalSettlementCalendar.PERCENTILE_20_BPS));
        uint256 premiumRaw = vm.envOr("PREMIUM_BPS", uint256(SeasonalSettlementCalendar.DEMO_PREMIUM_BPS));

        if (admin == address(0) || keeper == address(0)) revert("admin or keeper is zero");
        if (climatologyHash == bytes32(0) || scriptHash == bytes32(0)) revert("climatology or script hash is zero");
        if (percentileRaw != 2000 && percentileRaw != 3300) revert("PERCENTILE_BPS must be 2000 or 3300");
        if (premiumRaw == 0 || premiumRaw > SeasonalSettlementCalendar.MAX_PREMIUM_BPS) {
            revert("PREMIUM_BPS out of range");
        }

        SeasonalDroughtCover.SeasonTerms memory terms = SeasonalDroughtCover.SeasonTerms({
            subscriptionClosesAt: SeasonalSettlementCalendar.DEMO_SUBSCRIPTION_CLOSES_AT,
            seasonStartsAt: SeasonalSettlementCalendar.DEMO_SEASON_STARTS_AT,
            paperRecordDeadline: SeasonalSettlementCalendar.DEMO_PAPER_RECORD_DEADLINE,
            paperRetroactive: true,
            thresholdMilliMm: threshold,
            percentileBps: uint16(percentileRaw),
            climatologyHash: climatologyHash,
            premiumBps: uint16(premiumRaw),
            climatologyLastFebruaryYear: SeasonalSettlementCalendar.DEMO_CLIMATOLOGY_LAST_FEBRUARY_YEAR
        });

        console2.log("Chain", block.chainid);
        console2.log("Admin", admin);
        console2.log("Keeper", keeper);
        console2.log("Threshold milli-mm", threshold);
        console2.log("Percentile bps", percentileRaw);
        console2.log("Premium bps (placeholder if left at 2000)", premiumRaw);

        vm.startBroadcast(admin);
        token = new SepoliaDemoToken(admin);
        oracle = new ChirpsSeasonOracle(
            admin,
            keeper,
            scriptHash,
            SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE,
            SeasonalSettlementCalendar.DEMO_SOURCE_DEADLINE
        );
        cover = new SeasonalDroughtCover(admin, address(token), address(oracle), terms);
        oracle.grantRole(oracle.COVER_ROLE(), address(cover));
        // Demonstration balance only. aUSD is not redeemable and is not USDC.
        token.mint(admin, 1_000_000e6);
        vm.stopBroadcast();

        console2.log("SepoliaDemoToken (aUSD, not USDC)", address(token));
        console2.log("ChirpsSeasonOracle", address(oracle));
        console2.log("SeasonalDroughtCover", address(cover));
        console2.log("Paper record deadline unix", SeasonalSettlementCalendar.DEMO_PAPER_RECORD_DEADLINE);
        console2.log("Settlement not before unix", SeasonalSettlementCalendar.DEMO_SETTLEMENT_NOT_BEFORE);
        console2.log("Source deadline unix", SeasonalSettlementCalendar.DEMO_SOURCE_DEADLINE);
    }
}
