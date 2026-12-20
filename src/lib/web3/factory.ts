import { useChainId, useReadContract, useWriteContract } from "wagmi";
import PredictionFactoryAbi from "@/lib/contracts/abi/PredictionFactory.json" assert { type: "json" };
import { FACTORY_ADDRESSES } from "../contracts/addresses";
import { parseEther } from "viem/utils";

// ---------- Get factory address for the connected network ----------
export function useFactoryAddress(): `0x${string}` | undefined {
  const chainId = useChainId();
  if (!chainId) return undefined;
  return FACTORY_ADDRESSES[chainId];
}

// ---------- 1. Create a new prediction pool ----------
export function useCreatePredictionPool() {
  const { writeContractAsync } = useWriteContract();
  const factoryAddress = useFactoryAddress();

  return async (
    tokenPair: string,
    targetPrice: bigint,
    expiry: bigint,
    rampStart: bigint,
    creatorFee: bigint,
    initialLiquidityEth: string
  ) => {
    if (!factoryAddress) {
      throw new Error("Unsupported network. Please switch to a supported network.");
    }
    const value = parseEther(initialLiquidityEth);

    return await writeContractAsync({
      address: factoryAddress,
      abi: PredictionFactoryAbi,
      functionName: "createPredictionPool",
      args: [tokenPair, targetPrice, expiry, rampStart, creatorFee],
      value,
    });
  };
}

// ---------- 2. Get all pools (paginated) ----------
export function useAllPools(
  offset: bigint = BigInt(0),
  limit: bigint = BigInt(50)
) {
  const factoryAddress = useFactoryAddress();
  const poolsQuery = useReadContract({
    address: factoryAddress,
    abi: PredictionFactoryAbi,
    functionName: "getAllPools",
    args: [offset, limit],
    query: { enabled: Boolean(factoryAddress) },
  });

  return {
    allPools: poolsQuery.data as `0x${string}`[] | undefined,
    isLoading: poolsQuery.isLoading,
    isSupportedNetwork: Boolean(factoryAddress),
    refetch: poolsQuery.refetch,
  };
}

// ---------- 3. Get total number of pools ----------
export function useAllPoolsCount() {
  const factoryAddress = useFactoryAddress();
  const countQuery = useReadContract({
    address: factoryAddress,
    abi: PredictionFactoryAbi,
    functionName: "getAllPoolsCount",
    query: { enabled: Boolean(factoryAddress) },
  });

  return {
    totalPools: countQuery.data as bigint | undefined,
    isLoading: countQuery.isLoading,
    refetch: countQuery.refetch,
  };
}

// ---------- 4. Get pools created by a specific creator (paginated) ----------
export function useGetPoolsByCreator(
  creator: `0x${string}`,
  offset: bigint = BigInt(0),
  limit: bigint = BigInt(50)
) {
  const factoryAddress = useFactoryAddress();
  const poolsQuery = useReadContract({
    address: factoryAddress,
    abi: PredictionFactoryAbi,
    functionName: "getPoolsByCreator",
    args: [creator, offset, limit],
    query: { enabled: Boolean(factoryAddress && creator) },
  });

  return {
    pools: poolsQuery.data as `0x${string}`[] | undefined,
    isLoading: poolsQuery.isLoading,
    refetch: poolsQuery.refetch,
  };
}

// ---------- 5. Get number of pools by creator ----------
export function useGetPoolsByCreatorCount(creator: `0x${string}`) {
  const factoryAddress = useFactoryAddress();
  const countQuery = useReadContract({
    address: factoryAddress,
    abi: PredictionFactoryAbi,
    functionName: "getPoolsByCreatorCount",
    args: [creator],
    query: { enabled: Boolean(factoryAddress && creator) },
  });

  return {
    count: countQuery.data as bigint | undefined,
    isLoading: countQuery.isLoading,
    refetch: countQuery.refetch,
  };
}

// ---------- 6. Get price feed for a given token pair ----------
export function useGetPriceFeed(tokenPair: string) {
  const factoryAddress = useFactoryAddress();
  const feedQuery = useReadContract({
    address: factoryAddress,
    abi: PredictionFactoryAbi,
    functionName: "getPriceFeed",
    args: [tokenPair],
    query: { enabled: Boolean(factoryAddress && tokenPair) },
  });

  return {
    feedAddress: feedQuery.data as `0x${string}` | undefined,
    isLoading: feedQuery.isLoading,
    refetch: feedQuery.refetch,
  };
}

// ---------- 7. Set price feed (OWNER only) ----------
export function useSetPriceFeed() {
  const { writeContractAsync } = useWriteContract();
  const factoryAddress = useFactoryAddress();

  return {
    setPriceFeed: async (tokenPair: string, feedAddress: `0x${string}`) => {
      if (!factoryAddress) {
        throw new Error("Unsupported network. Please switch to a supported network.");
      }
      return await writeContractAsync({
        address: factoryAddress,
        abi: PredictionFactoryAbi,
        functionName: "setPriceFeed",
        args: [tokenPair, feedAddress],
      });
    },
  };
}

// ---------- 8. Get owner of the factory ----------
export function useFactoryOwner() {
  const factoryAddress = useFactoryAddress();
  const ownerQuery = useReadContract({
    address: factoryAddress,
    abi: PredictionFactoryAbi,
    functionName: "owner",
    query: { enabled: Boolean(factoryAddress) },
  });

  return {
    owner: ownerQuery.data as `0x${string}` | undefined,
    isLoading: ownerQuery.isLoading,
    refetch: ownerQuery.refetch,
  };
}

// ---------- 9. Check if an address is a valid pool ----------
export function useIsPool(poolAddress?: `0x${string}`) {
  const factoryAddress = useFactoryAddress();
  const enabled = Boolean(factoryAddress && poolAddress);
  const isPoolQuery = useReadContract({
    address: factoryAddress,
    abi: PredictionFactoryAbi,
    functionName: "isPool",
    args: poolAddress ? [poolAddress] : undefined,
    query: { enabled },
  });

  return {
    isPool: isPoolQuery.data as boolean | undefined,
    isLoading: isPoolQuery.isLoading || (enabled && isPoolQuery.data === undefined && !isPoolQuery.isError),
    isError: isPoolQuery.isError,
    refetch: isPoolQuery.refetch,
  };
}
