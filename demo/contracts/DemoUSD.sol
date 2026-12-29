// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @notice Faux dollar de démonstration. Aucune valeur, non échangeable.
contract DemoUSD is ERC20Permit, Ownable {
    constructor(address admin) ERC20("Aratea Demo Dollar", "dUSD") ERC20Permit("Aratea Demo Dollar") Ownable(admin) {}

    function decimals() public pure override returns (uint8) {
        return 2;
    }

    function mintBatch(address[] calldata to, uint256[] calldata amounts) external onlyOwner {
        for (uint256 i; i < to.length; ++i) _mint(to[i], amounts[i]);
    }
}
