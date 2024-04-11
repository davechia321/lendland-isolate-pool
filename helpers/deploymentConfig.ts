import { ethers } from "hardhat";
import { convertToUnit } from "./utils";
import { DeploymentsExtension } from "hardhat-deploy/types";

enum InterestRateModels {
	WhitePaper,
	JumpRate,
}

const ANY_CONTRACT = ethers.constants.AddressZero;
const BLOCKS_PER_YEAR = 10_512_000; // assuming a block is mined every 3 seconds
// const BSC_BLOCKS_PER_YEAR = 10_512_000; // assuming a block is mined every 3 seconds
// const ETH_BLOCKS_PER_YEAR = 2_628_000; // assuming a block is mined every 12 seconds
// const OPBNB_BLOCKS_PER_YEAR = 31_536_000; // assuming a block is mined every 1 seconds


const poolRegistryPermissions = (): AccessControlEntry[] => {
	const methods = [
		"setCollateralFactor(address,uint256,uint256)",
		"setMarketSupplyCaps(address[],uint256[])",
		"setMarketBorrowCaps(address[],uint256[])",
		"setLiquidationIncentive(uint256)",
		"setCloseFactor(uint256)",
		"setMinLiquidatableCollateral(uint256)",
		"supportMarket(address)",
	]

	return methods.map(method => ({
		caller: "PoolRegistry",
		target: ANY_CONTRACT,
		method,
	}))
}

const deployerPermissions = (): AccessControlEntry[] => {
	const methods = [
		"swapPoolsAssets(address[],uint256[],address[][])",
		"addPool(string,address,uint256,uint256,uint256)",
		"addMarket(AddMarketInput)",
		"setRewardTokenSpeeds(address[],uint256[],uint256[])",
		"setReduceReservesBlockDelta(uint256)",
	]

	return methods.map(method => ({
		caller: "account:deployer",
		target: ANY_CONTRACT,
		method,
	}))
}

const globalConfig: DeploymentConfig = {
	tokensConfig: [
		{
			isMock: true,
			name: "BSC-USD",
			symbol: "USDT",
			decimals: 18,
			tokenAddress: ethers.constants.AddressZero,
		}, {
			isMock: true,
			name: "LendLand",
			symbol: "XVS",
			decimals: 18,
			tokenAddress: ethers.constants.AddressZero,
		}, {
			isMock: true,
			name: "Bitcoin BEP2",
			symbol: "BTCB",
			decimals: 18,
			tokenAddress: ethers.constants.AddressZero,
		}, {
			isMock: true,
			name: "BinaryX",
			symbol: "BNX",
			decimals: 18,
			tokenAddress: ethers.constants.AddressZero,
		},
	],
	poolConfig: [
		{
			id: "Pool1",
			name: "Pool 1",
			closeFactor: convertToUnit(0.05, 18),
			liquidationIncentive: convertToUnit(1, 18),
			minLiquidatableCollateral: convertToUnit(100, 18),
			letokens: [
				{
					name: "LendLand BNX",
					asset: "BNX",
					symbol: "vBNX",
					rateModel: InterestRateModels.JumpRate.toString(),
					baseRatePerYear: convertToUnit(1, 16), // 1%
					multiplierPerYear: convertToUnit(0.25, 18),
					jumpMultiplierPerYear: convertToUnit(4, 18),
					kink_: convertToUnit(0.5, 18),
					collateralFactor: convertToUnit(0.6, 18),
					liquidationThreshold: convertToUnit(0.7, 18),
					reserveFactor: convertToUnit(0.25, 18),
					initialSupply: convertToUnit(10, 18),
					supplyCap: convertToUnit(932019, 18),
					borrowCap: convertToUnit(478980, 18),
					leTokenReceiver: "account:deployer",
					reduceReservesBlockDelta: "100",
				}, {
					name: "LendLand BTCB",
					asset: "BTCB",
					symbol: "vBTCB",
					rateModel: InterestRateModels.JumpRate.toString(),
					baseRatePerYear: "0",
					multiplierPerYear: convertToUnit(0.15, 18),
					jumpMultiplierPerYear: convertToUnit(3, 18),
					kink_: convertToUnit(0.6, 18),
					collateralFactor: convertToUnit(0.7, 18),
					liquidationThreshold: convertToUnit(0.8, 18),
					reserveFactor: convertToUnit(0.25, 18),
					initialSupply: convertToUnit(10, 18),
					supplyCap: convertToUnit(1000, 18),
					borrowCap: convertToUnit(1000, 18),
					leTokenReceiver: "account:deployer",
					reduceReservesBlockDelta: "100",
				},
			],
			rewards: [
				{
					asset: "XVS",
					markets: ["BNX", "BTCB"],
					supplySpeeds: [convertToUnit(23, 8), convertToUnit(23, 8)],
					borrowSpeeds: [convertToUnit(23, 8), convertToUnit(23, 8)],
				}, {
					asset: "BNX",
					markets: ["BNX"],
					supplySpeeds: [convertToUnit(33, 8)],
					borrowSpeeds: [convertToUnit(33, 8)],
				},
			],
		}
	],
	accessControlConfig: [
		...poolRegistryPermissions(),
		...deployerPermissions(),
	],
	preconfiguredAddresses: {
		VTreasury: "account:deployer",
	}
}

const getTokenConfig = (tokenSymbol: string, tokens: TokenConfig[]): TokenConfig => {
	const tokenCofig = tokens.find(
		({ symbol }) => symbol.toLocaleLowerCase().trim() === tokenSymbol.toLocaleLowerCase().trim(),
	)

	if (tokenCofig) {
		return tokenCofig;
	} else {
		throw Error(`Token ${tokenSymbol} is not found in the config`);
	}
}

const getTokenAddress = async (tokenConfig: TokenConfig, deployments: DeploymentsExtension) => {
	if (tokenConfig.isMock) {
		const token = await deployments.get(`Mock${tokenConfig.symbol}`);
		return token.address;
	} else {
		return tokenConfig.tokenAddress;
	}
}

export {
	globalConfig,
	getTokenConfig,
	getTokenAddress,
	BLOCKS_PER_YEAR,
	InterestRateModels
}