// import deployProtocolShareReserve from "@lendlandprotocol/protocol-reserve/dist/deploy/001-psr";
import { ethers } from "hardhat";
import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

import { PoolRegistry, LeToken } from "../typechain";

const getAllMarkets = async (poolRegistry: PoolRegistry): Promise<LeToken[]> => {
  const pools = await poolRegistry.getAllPools();
  const markets = await Promise.all(
    pools.map(async ({ comptroller }: { comptroller: string }): Promise<LeToken[]> => {
      const poolComptroller = await ethers.getContractAt("Comptroller", comptroller);
      const leTokenAddresses = await poolComptroller.getAllMarkets();
      const leTokens = await Promise.all(
        leTokenAddresses.map((leTokenAddress: string) => ethers.getContractAt("LeToken", leTokenAddress)),
      );
      return leTokens;
    }),
  );
  return markets.flat();
};

const setShortfallAddress = async (leToken: LeToken, shortfallAddress: string) => {
  if ((await leToken.shortfall()) !== shortfallAddress) {
    const tx = await leToken.setShortfallContract(shortfallAddress);
    await tx.wait();
  }
};

const setProtocolShareReserveAddress = async (leToken: LeToken, protocolShareReserveAddress: string) => {
  if ((await leToken.protocolShareReserve()) !== protocolShareReserveAddress) {
    const tx = await leToken.setProtocolShareReserve(protocolShareReserveAddress);
    await tx.wait();
  }
};

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const poolRegistry = await ethers.getContract<PoolRegistry>("PoolRegistry");
  const leTokens = await getAllMarkets(poolRegistry);
  let protocolShareReserveAddress;
  try {
    protocolShareReserveAddress = (await ethers.getContract("ProtocolShareReserve")).address;
  } catch (e) {
    if (!hre.network.live) {
      console.warn("ProtocolShareReserve contract not found. Deploying address");
      // await deployProtocolShareReserve(hre);
      protocolShareReserveAddress = (await ethers.getContract("ProtocolShareReserve")).address;
    } else {
      throw e;
    }
  }
  const shortfall = await ethers.getContract("Shortfall");

  for (const leToken of leTokens) {
    await setShortfallAddress(leToken, shortfall.address);
    await setProtocolShareReserveAddress(leToken, protocolShareReserveAddress);
  }
};

func.tags = ["FundsConfig", "il"];
func.skip = async (hre: HardhatRuntimeEnvironment) => hre.network.live;

export default func;
