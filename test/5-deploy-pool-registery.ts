import { deployments, ethers, getNamedAccounts, network } from "hardhat";

describe("deploy PoolRegistry", () => {
    before(async function () {
        this.deploy = deployments.deploy;
        this.deployer = (await getNamedAccounts()).deployer;
        this.networkName = network.name === "hardhat" ? "bobamainnet" : network.name;
    });

    it("PoolRegistry deployment", async function () {
        let accessControlManager = await ethers.getContract("AccessControlManager");
        await this.deploy("PoolRegistry", {
            from: this.deployer,
            contract: "PoolRegistry",
            proxy: {
                owner: this.deployer,
                proxyContract: "OpenZeppelinTransparentProxy",
                execute: {
                    methodName: "initialize",
                    args: [accessControlManager.address],
                },
                upgradeIndex: 0,
            },
            autoMine: true,
            log: true,
        })
    })
})