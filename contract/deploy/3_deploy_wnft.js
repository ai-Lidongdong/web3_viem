module.exports = async({ getNamedAccounts, deployments}) =>{
    const { firstAccount } = await getNamedAccounts();
    const { deploy, log } = deployments;

    log("Deploying wnft contract...");
    await deploy("WrappedNft", {
        contract: "WrappedNft",
        from: firstAccount,
        log: true,
        args: ["WrappedNft", "WMT"]
    })
    log("wnft contract deployed successfully");
}

module.exports.tags = ["destchain", "all"];
