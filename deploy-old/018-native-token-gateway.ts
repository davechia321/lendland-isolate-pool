import { ethers } from "hardhat";
import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

import { globalConfig } from "../helpers/deploymentConfig";

interface LeTokenConfig {
  name: string;
  address: string;
}

const VWNativeInfo: { [key: string]: LeTokenConfig[] } = {

}

const getVWNativeTokens = (networkName: string): LeTokenConfig[] => {
  const leTokensInfo = VWNativeInfo[networkName];
  if (leTokensInfo === undefined) {
    throw new Error(`config for network ${networkName} is not available.`);
  }

  return leTokensInfo;
}

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();
  const { preconfiguredAddresses } = globalConfig;

  const vWNativesInfo = getVWNativeTokens(hre.network.name);
  for (const vWNativeInfo of vWNativesInfo) {
    await deploy(`NativeTokenGateway_${vWNativeInfo.name}`, {
      contract: "NativeTokenGateway",
      from: deployer,
      args: [vWNativeInfo.address],
      log: true,
      autoMine: true,
    })

    const nativeTokenGateway = await ethers.getContract(`NativeTokenGateway_${vWNativeInfo.name}`);
    const targetOwner = preconfiguredAddresses.NormalTimelock || deployer;
    if (hre.network.live) {
      const tx = await nativeTokenGateway.transferOwnership(targetOwner);
      await tx.wait();
      console.log(`Transferred ownership of NativeTokenGateway_${vWNativeInfo.name} to Timelock`);
    }
  }
}

func.tags = ["NativeTokenGateway"];
func.skip = async (hre: HardhatRuntimeEnvironment) => !hre.network.live;

export default func;