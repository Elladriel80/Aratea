// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title  SepoliaDemoToken — demonstration unit for the DJF cover
/// @notice Not USDC. Not redeemable. Not a claim on anything off-chain.
///         The owner can mint. DeploySeasonalDroughtDemo refuses every chain
///         other than Arbitrum Sepolia. Do not point this token at mainnet.
contract SepoliaDemoToken is ERC20, Ownable {
    error ZeroAddress();
    error ZeroAmount();

    constructor(
        address admin
    ) ERC20("Aratea Sepolia Demo USD", "aUSD") Ownable(admin) {
        if (admin == address(0)) revert ZeroAddress();
    }

    function decimals() public pure override returns (uint8) {
        return 6;
    }

    function mint(
        address to,
        uint256 amount
    ) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        _mint(to, amount);
    }
}
