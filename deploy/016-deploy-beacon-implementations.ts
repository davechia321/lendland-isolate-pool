import { ethers } from "hardhat";
import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

// This deploy script deploys implementations for Comptroller and/or LeToken that should be updated through a VIP afterwards
const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();
  const poolRegistry = await ethers.getContract("PoolRegistry");

  // Comptroller Implementation
  await deploy("ComptrollerImpl", {
    contract: "Comptroller",
    from: deployer,
    args: [poolRegistry.address],
    log: true,
    autoMine: true,
  })

  // LeToken Implementation
  await deploy("LeTokenImpl", {
    contract: "LeToken",
    from: deployer,
    args: [],
    log: true,
    autoMine: true,
  })
}

func.tags = ["Implementations"];
export default func;