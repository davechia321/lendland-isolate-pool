import { BigNumber } from "ethers";
import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

import { globalConfig, getTokenConfig } from "../helpers/deploymentConfig";
import { getUnderlyingMock, getUnderlyingToken, getUnregisteredLeTokens, toAddress } from "../helpers/deploymentUtils";

const sumAmounts = async (tokens: { symbol: string; amount: BigNumber }[]) => {
  const amounts: { [symbol: string]: BigNumber } = {};
  for (const { symbol, amount } of tokens) {
    amounts[symbol] = amount.add(amounts[symbol] || 0);
  }

  return amounts;
}

const faucetTokens = async (deploymentConfig: DeploymentConfig, hre: HardhatRuntimeEnvironment) => {
  const { poolConfig, tokensConfig } = deploymentConfig;
  const unregisteredLeTokens = await getUnregisteredLeTokens(poolConfig, hre);
  const leTokenConfigs = unregisteredLeTokens.map((p: PoolConfig) => p.letokens).flat();
  const assetsToFaucet = leTokenConfigs
    .map((v: { asset: string }) => getTokenConfig(v.asset, tokensConfig))
    .filter((token: TokenConfig) => token.isMock || token.faucetInitialLiquidity)
    .map((token: TokenConfig) => token.symbol)

  const leTokensToFaucet = leTokenConfigs.filter((v: { asset: string }) => assetsToFaucet.includes(v.asset));

  const amounts = leTokensToFaucet.map((token: LeTokenConfig) => ({
    symbol: token.asset,
    amount: BigNumber.from(token.initialSupply),
  }))

  const totalAmounts = await sumAmounts(amounts);
  for (const [symbol, amount] of Object.entries(totalAmounts)) {
    const tokenContract = await getUnderlyingMock(symbol);
    console.log(`Minting ${amount} mock ${symbol} to owner`);
    const tx = await tokenContract.faucet(amount, { gasLimit: 5000000 });
    await tx.wait(1);
  }
}

const sendInitialLiquidityToTreasury = async (deploymentConfig: DeploymentConfig, hre: HardhatRuntimeEnvironment) => {
  if (hre.network.name == "bscmainnet" || hre.network.name == "ethereum") {
    return;
  }

  const { poolConfig, tokensConfig, preconfiguredAddresses } = deploymentConfig;
  const unregisteredLeTokens = await getUnregisteredLeTokens(poolConfig, hre);
  const leTokenConfigs = unregisteredLeTokens.map((p: PoolConfig) => p.letokens).flat();

  const amounts = leTokenConfigs.map((token: LeTokenConfig) => ({
    symbol: token.asset,
    amount: BigNumber.from(token.initialSupply),
  }))

  const totalAmounts = await sumAmounts(amounts);
  for (const [symbol, amount] of Object.entries(totalAmounts)) {
    const tokenContract = await getUnderlyingToken(symbol, tokensConfig);
    console.log(`Sending ${amount} ${symbol} to VTreasury`);
    console.log(`Token Contract: ${tokenContract.address}`);
    console.log(`Token Contract: ${amount.toString()}`);
    const treasuryAddress = await toAddress(preconfiguredAddresses.VTreasury || "VTreasury", hre);
    console.log(`Token Contract: ${treasuryAddress}`);

    const tx = await tokenContract.transfer(treasuryAddress, amount, { gasLimit: 5000000 });
    await tx.wait(1);
  }
}

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  await faucetTokens(globalConfig, hre);
  await sendInitialLiquidityToTreasury(globalConfig, hre);
}

func.tags = ["InitialLiquidity", "il"];
export default func;