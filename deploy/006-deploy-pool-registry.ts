import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

import { globalConfig } from "../helpers/deploymentConfig";
import { toAddress } from "../helpers/deploymentUtils";
import { ethers } from "hardhat";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;

  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();
  const { preconfiguredAddresses } = globalConfig;
  const NormalTimelock = preconfiguredAddresses.NormalTimelock || "account:deployer";
  const AccessControlManager = preconfiguredAddresses.AccessControlManager || "AccessControlManager";

  const proxyOwnerAddress = await toAddress(NormalTimelock, hre);
  const accessControlManagerAddress = await toAddress(AccessControlManager, hre);

  await deploy("PoolRegistry", {
    from: deployer,
    contract: "PoolRegistry",
    proxy: {
      owner: proxyOwnerAddress,
      proxyContract: "OpenZeppelinTransparentProxy",
      execute: {
        methodName: "initialize",
        args: [accessControlManagerAddress],
      },
      upgradeIndex: 0,
    },
    autoMine: true,
    log: true,
  })
}

func.tags = ["PoolRegistry", "il"];
export default func;