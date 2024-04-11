// SPDX-License-Identifier: BSD-3-Clause
pragma solidity ^0.8.10;

import { ResilientOracleInterface } from "../../access-controll/interfaces/OracleInterface.sol";
import { BinanceOracle } from "../../access-controll/BinanceOracle.sol";
import { ChainlinkOracle } from "../../access-controll/ChainlinkOracle.sol";
import { ProtocolShareReserve } from "../../access-controll/ProtocolShareReserve.sol";
import { LeToken } from "../../LeToken.sol";

contract MockPriceOracle is ResilientOracleInterface {
    mapping(address => uint256) public assetPrices;

    //set price in 6 decimal precision
    // solhint-disable-next-line no-empty-blocks
    constructor() {}

    function setPrice(address asset, uint256 price) external {
        assetPrices[asset] = price;
    }

    // solhint-disable-next-line no-empty-blocks
    function updatePrice(address leToken) external override {}

    // solhint-disable-next-line no-empty-blocks
    function updateAssetPrice(address asset) external override {}

    function getPrice(address asset) external view returns (uint256) {
        return assetPrices[asset];
    }

    //https://compound.finance/docs/prices
    function getUnderlyingPrice(address leToken) public view override returns (uint256) {
        return assetPrices[LeToken(leToken).underlying()];
    }
}
