import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

const deploy: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  await deploy("Chain2048", {
    from: deployer,
    args: [],
    log: true,
    waitConfirmations: 1,
  });
};

deploy.tags = ["Chain2048"];

export default deploy;

