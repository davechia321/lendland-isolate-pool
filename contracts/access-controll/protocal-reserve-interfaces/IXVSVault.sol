// SPDX-License-Identifier: BSD-3-Clause
pragma solidity 0.8.13;

/// @title IXVSVaultProxy
/// @author LendLand
/// @notice Interface implemented by `XVSVault`.
interface IXVSVault {
    function xvsStore() external view returns (address);
}
