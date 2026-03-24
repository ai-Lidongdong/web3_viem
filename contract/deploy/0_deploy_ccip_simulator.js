const { developmentChains } = require('../helper-hardhat-config');

module.exports = async({ getNamedAccounts, deployments}) =>{
    if(developmentChains.includes(network.name)) {
    const { firstAccount } = await getNamedAccounts();
    const { deploy, log } = deployments;

    log("Deploying CCIP simulator contract...");
    await deploy("CCIPLocalSimulator", {
        contract: "CCIPLocalSimulator",
        from: firstAccount, 
        log: true,
        args: []
    })
    log("CCIP simulator contract deployed successfully");
    }
}
module.exports.tags = ["all", "test"];