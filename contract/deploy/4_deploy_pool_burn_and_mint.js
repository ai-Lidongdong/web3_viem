const { network } = require("hardhat");
const { developmentChains, networkConfig } = require("../helper-hardhat-config");

module.exports = async({ getNamedAccounts, deployments}) =>{
    const { firstAccount } = await getNamedAccounts();
    const { deploy, log } = deployments;

    log("NFTPoolBurnAndMint deploying...");
    let destinationRouter;
    let linkTokenAddr;

    // address _router, address _link, address nftAddr
    if(developmentChains.includes(network.name)) {
        const ccipSimulatorDeployment = await deployments.get("CCIPLocalSimulator")
        const ccipSimulator = await ethers.getContractAt("CCIPLocalSimulator", ccipSimulatorDeployment.address)

        const ccipConfig = await ccipSimulator.configuration();
        destinationRouter = ccipConfig.destinationRouter_;
        linkTokenAddr = ccipConfig.linkToken_;
    } else {
        destinationRouter = networkConfig[network.config.chainId].router;
        linkTokenAddr = networkConfig[network.config.chainId].linkToken;
    }
    const wnftDeployment = await deployments.get("WrappedNft");
    const wnftAddr = wnftDeployment.address;

    await deploy("NFTPoolBurnAndMint", {
        contract: "NFTPoolBurnAndMint",
        from: firstAccount,
        log: true,
        args: [destinationRouter, linkTokenAddr, wnftAddr]
    })
}

module.exports.tags = ["destchain", "all"];
