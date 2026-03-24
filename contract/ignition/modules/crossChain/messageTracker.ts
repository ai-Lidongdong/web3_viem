import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("MessageTrackerModule", (m) => {
    const router = '0x0BF3dE8c5D3e8A2B34D2BEeB17ABfCeBaf363A59';
    const linkToken = '0x779877A7B0D9E8603169DdbD7836e478b4624789';
    const counter = m.contract("MessageTracker", [
        router,
        linkToken
    ]);
    return { counter };
});

// npx hardhat ignition deploy ignition/modules/crossChain/messageTracker.ts --network sepolia