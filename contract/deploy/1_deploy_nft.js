module.exports = async({ getNamedAccounts, deployments}) =>{
    const { firstAccount } = await getNamedAccounts();
    const { deploy, log } = deployments;

    log("Deploying nft contract...");
    await deploy("SourceNft", {
        contract: "SourceNft",
        from: firstAccount,
        log: true,
        args: ["SourceNft", "MT"]
    })
    log("nft contract deployed successfully");
}

module.exports.tags = ["sourcechain", "all"];
