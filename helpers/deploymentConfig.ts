import { ethers } from "hardhat";
import { convertToUnit } from "./utils";
import { DeploymentsExtension } from "hardhat-deploy/types";


export type NetworkConfig = {
	hardhat?: DeploymentConfig;
	bobamainnet?: DeploymentConfig;
	sepolia?: DeploymentConfig;
};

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

export const preconfiguredAddresses = {
	hardhat: {
		LeTreasury: "account:deployer",
	},
	bobamainnet: {
		AccessControlManager: "",
		SwapRouter: "",
		Shortfall: "0xf37530A8a810Fcb501AA0Ecd0B0699388F0F2209",
		LeTreasury: "account:deployer"
	},
	sepolia: {
		AccessControlManager: "",
		LeTreasury: "account:deployer"
	}
};

const globalConfig: NetworkConfig = {
	hardhat: {
		tokensConfig: [
			{
				isMock: true,
				name: "BOBA",
				symbol: "BOBA",
				decimals: 18,
				tokenAddress: "0xa18bF3994C0Cc6E3b63ac420308E5383f53120D7"
			}, {
				isMock: true,
				name: "wrappedETH",
				symbol: "WETH",
				decimals: 18,
				tokenAddress: "0xDeadDeAddeAddEAddeadDEaDDEAdDeaDDeAD0000"
			},
			{
				isMock: true,
				name: "LELA",
				symbol: "LELA",
				decimals: 18,
				tokenAddress: "0xA11c8D9DC9b66E209Ef60F0C8D969D3CD988782c"
			},
			{
				isMock: true,
				name: "USDC",
				symbol: "USDC",
				decimals: 6,
				tokenAddress: "0x66a2A913e447d6b4BF33EFbec43aAeF87890FBbc"
			}
		],
		poolConfig: [
			{
				id: "BOBALELA",
				name: "BOBA LELA",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "Boba (BOBALELA)",
						asset: "BOBA",
						symbol: "leBOBA_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "USDC (BOBALELA)",
						asset: "USDC",
						symbol: "leUSDC_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 6), // USDC has 6 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 6), // USDC has 6 decimals on testnet
						borrowCap: convertToUnit(400_000, 6), // USDC has 6 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [
					// {
					// 	asset: "HAY",
					// 	markets: ["HAY"],
					// 	supplySpeeds: ["1860119047619047"], // 1500 HAY over 28 days (806400 blocks)
					// 	borrowSpeeds: ["1860119047619047"], // 1500 HAY over 28 days (806400 blocks)
					// },
				],
			},
			{
				id: "WETHUSDC",
				name: "WETH USDC",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "WETH (WETHUSDC)",
						asset: "WETH",
						symbol: "leWETH_WETHUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "USDC (WETHUSDC)",
						asset: "USDC",
						symbol: "leUSDC_WETHUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 6), // USDC has 6 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 6), // USDC has 6 decimals on testnet
						borrowCap: convertToUnit(400_000, 6), // USDC has 6 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
			{
				id: "WETHBOBA",
				name: "WETH BOBA",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "WETH (WETHBOBA)",
						asset: "WETH",
						symbol: "leWETH_WETHBOBA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "BOBA (WETHBOBA)",
						asset: "BOBA",
						symbol: "leBOBA_WETHBOBA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(1_000_000, 18),
						borrowCap: convertToUnit(400_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
			{
				id: "LELAUSDC",
				name: "LELA USDC",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "LELA (LELAUSDC)",
						asset: "LELA",
						symbol: "leLELA_LELAUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "USDC (LELAUSDC)",
						asset: "USDC",
						symbol: "leUSDC_LELAUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 6), // USDC has 6 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 6), // USDC has 6 decimals on testnet
						borrowCap: convertToUnit(400_000, 6), // USDC has 6 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
			{
				id: "BOBALELA",
				name: "BOBA LELA",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "BOBA (BOBALELA)",
						asset: "BOBA",
						symbol: "leBOBA_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "LELA (BOBALELA)",
						asset: "LELA",
						symbol: "leLELA_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 18), // USDC has 18 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 18), // USDC has 18 decimals on testnet
						borrowCap: convertToUnit(400_000, 18), // USDC has 18 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
		],
		accessControlConfig: [
			...poolRegistryPermissions()
		],
		preconfiguredAddresses: preconfiguredAddresses.hardhat,
	},
	sepolia: {
		tokensConfig: [
			{
				isMock: true,
				name: "BOBA",
				symbol: "BOBA",
				decimals: 18,
				tokenAddress: "0xa18bF3994C0Cc6E3b63ac420308E5383f53120D7"
			}, {
				isMock: true,
				name: "wrappedETH",
				symbol: "WETH",
				decimals: 18,
				tokenAddress: "0xDeadDeAddeAddEAddeadDEaDDEAdDeaDDeAD0000"
			},
			{
				isMock: true,
				name: "LELA",
				symbol: "LELA",
				decimals: 18,
				tokenAddress: "0xA11c8D9DC9b66E209Ef60F0C8D969D3CD988782c"
			},
			{
				isMock: true,
				name: "USDC",
				symbol: "USDC",
				decimals: 6,
				tokenAddress: "0x66a2A913e447d6b4BF33EFbec43aAeF87890FBbc"
			}
		],
		poolConfig: [
			{
				id: "BOBALELA",
				name: "BOBA LELA",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "Boba (BOBALELA)",
						asset: "BOBA",
						symbol: "leBOBA_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "USDC (BOBALELA)",
						asset: "USDC",
						symbol: "leUSDC_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 6), // USDC has 6 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 6), // USDC has 6 decimals on testnet
						borrowCap: convertToUnit(400_000, 6), // USDC has 6 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [
					// {
					// 	asset: "HAY",
					// 	markets: ["HAY"],
					// 	supplySpeeds: ["1860119047619047"], // 1500 HAY over 28 days (806400 blocks)
					// 	borrowSpeeds: ["1860119047619047"], // 1500 HAY over 28 days (806400 blocks)
					// },
				],
			},
			{
				id: "WETHUSDC",
				name: "WETH USDC",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "WETH (WETHUSDC)",
						asset: "WETH",
						symbol: "leWETH_WETHUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "USDC (WETHUSDC)",
						asset: "USDC",
						symbol: "leUSDC_WETHUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 6), // USDC has 6 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 6), // USDC has 6 decimals on testnet
						borrowCap: convertToUnit(400_000, 6), // USDC has 6 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
			{
				id: "WETHBOBA",
				name: "WETH BOBA",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "WETH (WETHBOBA)",
						asset: "WETH",
						symbol: "leWETH_WETHBOBA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "BOBA (WETHBOBA)",
						asset: "BOBA",
						symbol: "leBOBA_WETHBOBA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(1_000_000, 18),
						borrowCap: convertToUnit(400_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
			{
				id: "LELAUSDC",
				name: "LELA USDC",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "LELA (LELAUSDC)",
						asset: "LELA",
						symbol: "leLELA_LELAUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "USDC (LELAUSDC)",
						asset: "USDC",
						symbol: "leUSDC_LELAUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 6), // USDC has 6 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 6), // USDC has 6 decimals on testnet
						borrowCap: convertToUnit(400_000, 6), // USDC has 6 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
			{
				id: "BOBALELA",
				name: "BOBA LELA",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "BOBA (BOBALELA)",
						asset: "BOBA",
						symbol: "leBOBA_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "LELA (BOBALELA)",
						asset: "LELA",
						symbol: "leLELA_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 18), // USDC has 18 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 18), // USDC has 18 decimals on testnet
						borrowCap: convertToUnit(400_000, 18), // USDC has 18 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
		],
		accessControlConfig: [
			...poolRegistryPermissions()
		],
		preconfiguredAddresses: preconfiguredAddresses.sepolia,
	},
	bobamainnet: {
		tokensConfig: [
			{
				isMock: true,
				name: "BOBA",
				symbol: "BOBA",
				decimals: 18,
				tokenAddress: "0xa18bF3994C0Cc6E3b63ac420308E5383f53120D7"
			}, {
				isMock: true,
				name: "wrappedETH",
				symbol: "WETH",
				decimals: 18,
				tokenAddress: "0xDeadDeAddeAddEAddeadDEaDDEAdDeaDDeAD0000"
			},
			{
				isMock: true,
				name: "LELA",
				symbol: "LELA",
				decimals: 18,
				tokenAddress: "0xA11c8D9DC9b66E209Ef60F0C8D969D3CD988782c"
			},
			{
				isMock: true,
				name: "USDC",
				symbol: "USDC",
				decimals: 6,
				tokenAddress: "0x66a2A913e447d6b4BF33EFbec43aAeF87890FBbc"
			}
		],
		poolConfig: [
			{
				id: "BOBALELA",
				name: "BOBA LELA",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "Boba (BOBALELA)",
						asset: "BOBA",
						symbol: "leBOBA_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "USDC (BOBALELA)",
						asset: "USDC",
						symbol: "leUSDC_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 6), // USDC has 6 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 6), // USDC has 6 decimals on testnet
						borrowCap: convertToUnit(400_000, 6), // USDC has 6 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [
					// {
					// 	asset: "HAY",
					// 	markets: ["HAY"],
					// 	supplySpeeds: ["1860119047619047"], // 1500 HAY over 28 days (806400 blocks)
					// 	borrowSpeeds: ["1860119047619047"], // 1500 HAY over 28 days (806400 blocks)
					// },
				],
			},
			{
				id: "WETHUSDC",
				name: "WETH USDC",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "WETH (WETHUSDC)",
						asset: "WETH",
						symbol: "leWETH_WETHUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "USDC (WETHUSDC)",
						asset: "USDC",
						symbol: "leUSDC_WETHUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 6), // USDC has 6 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 6), // USDC has 6 decimals on testnet
						borrowCap: convertToUnit(400_000, 6), // USDC has 6 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
			{
				id: "WETHBOBA",
				name: "WETH BOBA",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "WETH (WETHBOBA)",
						asset: "WETH",
						symbol: "leWETH_WETHBOBA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "BOBA (WETHBOBA)",
						asset: "BOBA",
						symbol: "leBOBA_WETHBOBA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(1_000_000, 18),
						borrowCap: convertToUnit(400_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
			{
				id: "LELAUSDC",
				name: "LELA USDC",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "LELA (LELAUSDC)",
						asset: "LELA",
						symbol: "leLELA_LELAUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "USDC (LELAUSDC)",
						asset: "USDC",
						symbol: "leUSDC_LELAUSDC",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 6), // USDC has 6 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 6), // USDC has 6 decimals on testnet
						borrowCap: convertToUnit(400_000, 6), // USDC has 6 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
			{
				id: "BOBALELA",
				name: "BOBA LELA",
				closeFactor: convertToUnit("0.5", 18),
				liquidationIncentive: convertToUnit("1.1", 18),
				minLiquidatableCollateral: convertToUnit("100", 18),
				letokens: [
					{
						name: "BOBA (BOBALELA)",
						asset: "BOBA",
						symbol: "leBOBA_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.1", 18),
						jumpMultiplierPerYear: convertToUnit("3", 18),
						kink_: convertToUnit("0.8", 18),
						collateralFactor: convertToUnit("0.65", 18),
						liquidationThreshold: convertToUnit("0.7", 18),
						reserveFactor: convertToUnit("0.2", 18),
						initialSupply: convertToUnit(10_000, 18),
						supplyCap: convertToUnit(500_000, 18),
						borrowCap: convertToUnit(200_000, 18),
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					},
					{
						name: "LELA (BOBALELA)",
						asset: "LELA",
						symbol: "leLELA_BOBALELA",
						rateModel: InterestRateModels.JumpRate.toString(),
						baseRatePerYear: convertToUnit("0.02", 18),
						multiplierPerYear: convertToUnit("0.05", 18),
						jumpMultiplierPerYear: convertToUnit("2.5", 18),
						kink_: convertToUnit("0.6", 18),
						collateralFactor: convertToUnit("0.8", 18),
						liquidationThreshold: convertToUnit("0.88", 18),
						reserveFactor: convertToUnit("0.1", 18),
						initialSupply: convertToUnit(10_000, 18), // USDC has 18 decimals on testnet
						supplyCap: convertToUnit(1_000_000, 18), // USDC has 18 decimals on testnet
						borrowCap: convertToUnit(400_000, 18), // USDC has 18 decimals on testnet
						leTokenReceiver: preconfiguredAddresses.sepolia.VTreasury,
						reduceReservesBlockDelta: "100",
					}
				],
				rewards: [],
			},
		],
		accessControlConfig: [
			...poolRegistryPermissions()
		],
		preconfiguredAddresses: preconfiguredAddresses.sepolia,
	},
};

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