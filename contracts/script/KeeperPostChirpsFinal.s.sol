// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

import {Script, console2} from "forge-std/Script.sol";

import {ChirpsSeasonOracle} from "../src/insurance/ChirpsSeasonOracle.sol";

/// @title  KeeperPostChirpsFinal — one post of the DJF final index
/// @notice Signer is the keeper (KEEPER_ROLE), supplied on the CLI. This file
///         reads no private key. Reverts off Arbitrum Sepolia (chainid 421614).
///
///         Required env:
///           ORACLE_ADDRESS
///           INDEX_MILLI_MM
///           DECEMBER_HASH     keccak256 of chirps-v2.0.YYYY.12.tif.gz bytes
///           JANUARY_HASH
///           FEBRUARY_HASH
///
///         The contract stores keccak256(abi.encode(december, january, february))
///         as the source-file hash and the script hash pinned at construction.
contract KeeperPostChirpsFinal is Script {
    function run() external {
        if (block.chainid != 421_614) {
            revert("KeeperPostChirpsFinal: Arbitrum Sepolia only (chainid 421614)");
        }

        ChirpsSeasonOracle oracle = ChirpsSeasonOracle(vm.envAddress("ORACLE_ADDRESS"));
        uint256 index = vm.envUint("INDEX_MILLI_MM");
        bytes32 decemberHash = vm.envBytes32("DECEMBER_HASH");
        bytes32 januaryHash = vm.envBytes32("JANUARY_HASH");
        bytes32 februaryHash = vm.envBytes32("FEBRUARY_HASH");
        if (address(oracle) == address(0)) revert("ORACLE_ADDRESS zero");

        console2.log("Oracle", address(oracle));
        console2.log("Index milli-mm", index);
        console2.log("Settlement not before", oracle.settlementNotBefore());
        console2.log("Source deadline", oracle.sourceDeadline());

        vm.startBroadcast();
        oracle.postFinal(index, decemberHash, januaryHash, februaryHash);
        vm.stopBroadcast();
    }
}
