// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

/// @title IChirpsSeasonOracle — one posted CHIRPS final for one DJF season
/// @notice The oracle stores a keeper's post. It does not fetch CHIRPS.
///         Reproduction is off-chain from the pinned file hashes and the pinned script hash.
interface IChirpsSeasonOracle {
    enum Phase {
        AwaitingFinal,
        Posted,
        Challenged,
        ChallengedWithDissent,
        Final,
        ExpiredUnposted
    }

    struct Settlement {
        uint256 indexMilliMm;
        bytes32 decemberHash;
        bytes32 januaryHash;
        bytes32 februaryHash;
        bytes32 sourceFileHash;
        bytes32 scriptHash;
        uint64 postedAt;
        bool finalized;
    }

    function phase() external view returns (Phase);

    function pinnedScriptHash() external view returns (bytes32);

    function settlementNotBefore() external view returns (uint64);

    function sourceDeadline() external view returns (uint64);

    function medBoxId() external view returns (bytes32);

    function settlement() external view returns (Settlement memory);

    function openChallenge(
        address challenger,
        bytes32 objectionHash
    ) external;

    function submitReproduction(
        address challenger,
        uint256 indexMilliMm,
        bytes32 decemberHash,
        bytes32 januaryHash,
        bytes32 februaryHash
    ) external;

    function finalizeUnchallenged() external;

    function lapseChallenge() external;

    function expireDissent() external;

    function markSourceExpired() external;
}
