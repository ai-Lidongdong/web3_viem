
import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("AcknowledgerModule", (m) => {
    const router = '0x9C32fCB86BF0f4a1A8921a9Fe46de3198bb884B2';
    const linkToken = '0x0Fd9e8d3aF1aaee056EB9e802c3A762a667b1904';
    const counter = m.contract("Acknowledger", [
        router,
        linkToken
    ]);
    return { counter };
});

// npx hardhat ignition deploy ignition/modules/crossChain/acknowledger.ts --network amoy