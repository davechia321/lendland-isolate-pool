// SPDX-License-Identifier: BSD-3-Clause
pragma solidity 0.8.13;

interface IPoolRegistry {
    /// @notice Get LeToken in the Pool for an Asset
    function getLeTokenForAsset(address comptroller, address asset) external view returns (address);

    /// @notice Get the addresss of the Pools supported that include a market for the provided asset
    function getPoolsSupportedByAsset(address asset) external view returns (address[] memory);
}
