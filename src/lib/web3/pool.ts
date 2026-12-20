import { useReadContract, useWriteContract, useAccount } from "wagmi";
import abi from "@/lib/contracts/abi/PredictionPool.json" assert { type: "json" };
import { parseEther } from "viem/utils";

// ========== READ HOOKS ==========

export function usePoolMetadata(address?: `0x${string}`) {
  const enabled = !!address && address.startsWith("0x");

  const tokenPairQuery = useReadContract({
    abi,
    address,
    functionName: "tokenPair",
    query: { enabled },
  });

  const targetPriceQuery = useReadContract({
    abi,
    address,
    functionName: "targetPrice",
    query: { enabled },
  });

  const expiryQuery = useReadContract({
    abi,
    address,
    functionName: "expiry",
    query: { enabled },
  });

  const rampStartQuery = useReadContract({
    abi,
    address,
    functionName: "rampStart",
    query: { enabled },
  });

  const creatorFeeQuery = useReadContract({
    abi,
    address,
    functionName: "creatorFee",
    query: { enabled },
  });

  const snapshotPriceQuery = useReadContract({
    abi,
    address,
    functionName: "snapshotPrice",
    query: { enabled },
  });

  const snapshotTakenQuery = useReadContract({
    abi,
    address,
    functionName: "snapshotTaken",
    query: { enabled },
  });

  const latestPriceQuery = useReadContract({
    abi,
    address,
    functionName: "getLatestPrice",
    query: { enabled },
  });

  const currentFeeQuery = useReadContract({
    abi,
    address,
    functionName: "fee",
    query: { enabled },
  });

  const creatorQuery = useReadContract({
    abi,
    address,
    functionName: "creator",
    query: { enabled },
  });

  const protocolFeeRecipientQuery = useReadContract({
    abi,
    address,
    functionName: "protocolFeeRecipient",
    query: { enabled },
  });

  const createdAtQuery = useReadContract({
    abi,
    address,
    functionName: "createdAt",
    query: { enabled },
  });

  const queries = [
    tokenPairQuery,
    targetPriceQuery,
    expiryQuery,
    rampStartQuery,
    creatorFeeQuery,
    snapshotPriceQuery,
    snapshotTakenQuery,
    latestPriceQuery,
    currentFeeQuery,
    creatorQuery,
    protocolFeeRecipientQuery,
    createdAtQuery,
  ];

  const isLoading = enabled && queries.some((q) => q.isLoading);
  const isError = queries.some((q) => q.isError);

  const hasRequiredData =
    tokenPairQuery.data !== undefined &&
    targetPriceQuery.data !== undefined &&
    expiryQuery.data !== undefined &&
    rampStartQuery.data !== undefined &&
    creatorFeeQuery.data !== undefined &&
    latestPriceQuery.data !== undefined;

  return {
    metadata: hasRequiredData
      ? {
          tokenPair: tokenPairQuery.data,
          targetPrice: targetPriceQuery.data,
          expiry: expiryQuery.data,
          rampStart: rampStartQuery.data,
          creatorFee: creatorFeeQuery.data,
          latestPrice: latestPriceQuery.data,
          currentFee: currentFeeQuery.data,
          snapshotPrice: snapshotPriceQuery.data,
          snapshotTaken: snapshotTakenQuery.data,
          creator: creatorQuery.data as `0x${string}` | undefined,
          protocolFeeRecipient: protocolFeeRecipientQuery.data as `0x${string}` | undefined,
          createdAt: createdAtQuery.data,
        }
      : null,
    isLoading,
    isError,
    refetch: async () => {
      await Promise.all(queries.map((q) => q.refetch()));
    },
  };
}

// ========== USER SHARES ==========

export function useGetUserShares(address?: `0x${string}`, user?: string) {
  const enabled = !!address && !!user;

  const bullSharesQuery = useReadContract({
    abi,
    address,
    functionName: "bullShares",
    args: user ? [user] : undefined,
    query: { enabled },
  });

  const bearSharesQuery = useReadContract({
    abi,
    address,
    functionName: "bearShares",
    args: user ? [user] : undefined,
    query: { enabled },
  });

  return {
    bullShares: (bullSharesQuery.data as bigint) || BigInt(0),
    bearShares: (bearSharesQuery.data as bigint) || BigInt(0),
    refetch: async () => {
      await Promise.all([bullSharesQuery.refetch(), bearSharesQuery.refetch()]);
    },
  };
}

// ========== TOTAL SHARES ==========

export function useTotalShares(address?: `0x${string}`) {
  const enabled = !!address && address.startsWith("0x");
  const totalBullSharesQuery = useReadContract({
    abi,
    address,
    functionName: "totalBullShares",
    query: { enabled },
  });

  const totalBearSharesQuery = useReadContract({
    abi,
    address,
    functionName: "totalBearShares",
    query: { enabled },
  });

  return {
    totalBullShares: (totalBullSharesQuery.data as bigint) || BigInt(0),
    totalBearShares: (totalBearSharesQuery.data as bigint) || BigInt(0),
    refetch: async () => {
      await Promise.all([totalBullSharesQuery.refetch(), totalBearSharesQuery.refetch()]);
    },
  };
}

// ========== TOKEN PRICES ==========

export function useTokenPrices(address?: `0x${string}`) {
  const enabled = !!address && address.startsWith("0x");
  const priceBuyBullQuery = useReadContract({
    abi,
    address,
    functionName: "priceBuyBull",
    query: { enabled },
  });

  const priceBuyBearQuery = useReadContract({
    abi,
    address,
    functionName: "priceBuyBear",
    query: { enabled },
  });

  const priceSellBullQuery = useReadContract({
    abi,
    address,
    functionName: "priceSellBull",
    query: { enabled },
  });

  const priceSellBearQuery = useReadContract({
    abi,
    address,
    functionName: "priceSellBear",
    query: { enabled },
  });

  return {
    priceBuyBull: (priceBuyBullQuery.data as bigint) || BigInt(0),
    priceBuyBear: (priceBuyBearQuery.data as bigint) || BigInt(0),
    priceSellBull: (priceSellBullQuery.data as bigint) || BigInt(0),
    priceSellBear: (priceSellBearQuery.data as bigint) || BigInt(0),
    refetch: async () => {
      await Promise.all([
        priceBuyBullQuery.refetch(),
        priceBuyBearQuery.refetch(),
        priceSellBullQuery.refetch(),
        priceSellBearQuery.refetch(),
      ]);
    },
  };
}

// ========== POOL STATE ==========

export function usePoolState(address?: `0x${string}`): {
  state: {
    bullReserve: bigint;
    bearReserve: bigint;
    bullPrice: bigint;
    bearPrice: bigint;
    currentFee: bigint;
    tvl: bigint;
  } | null;
  isLoading: boolean;
  refetch: () => Promise<unknown>;
} {
  const enabled = !!address && address.startsWith("0x");
  const poolStateQuery = useReadContract({
    abi,
    address,
    functionName: "getPoolState",
    query: { enabled },
  });

  const data = poolStateQuery.data as
    | [bigint, bigint, bigint, bigint, bigint, bigint]
    | undefined;

  const state = data
    ? {
        bullReserve: data[0],
        bearReserve: data[1],
        bullPrice: data[2],
        bearPrice: data[3],
        currentFee: data[4],
        tvl: data[5],
      }
    : null;

  return {
    state,
    isLoading: poolStateQuery.isLoading,
    refetch: poolStateQuery.refetch,
  };
}

// ========== USER POSITION ==========

export function useUserPosition(
  address?: `0x${string}`,
  user?: string,
  side?: "BULL" | "BEAR"
) {
  const sideEnum = side === "BULL" ? 0 : 1;
  const enabled = !!address && !!user && !!side;

  const positionQuery = useReadContract({
    abi,
    address,
    functionName: "getUserPosition",
    args: user && side ? [user, sideEnum] : undefined,
    query: { enabled },
  });

  if (!positionQuery.data) {
    return {
      shares: BigInt(0),
      value: BigInt(0),
      refetch: positionQuery.refetch,
    };
  }

  const [shares, value] = positionQuery.data as [bigint, bigint];

  return { shares, value, refetch: positionQuery.refetch };
}

// ========== TVL ==========

export function usePoolTVL(address?: `0x${string}`) {
  const enabled = !!address && address.startsWith("0x");
  const tvlQuery = useReadContract({
    abi,
    address,
    functionName: "getTVL",
    query: { enabled },
  });

  return {
    tvl: (tvlQuery.data as bigint) || BigInt(0),
    refetch: tvlQuery.refetch,
  };
}

// ========== WRITE FUNCTIONS ==========

export function usePoolWrites(poolAddress?: `0x${string}`) {
  const { writeContractAsync } = useWriteContract();
  const { address: user } = useAccount();
  const enabled = !!poolAddress;

  const mint = async (side: "BULL" | "BEAR", amountEth: string) => {
    if (!enabled) throw new Error("No pool address provided");
    const sideEnum = side === "BULL" ? 0 : 1;
    const value = parseEther(amountEth);

    return await writeContractAsync({
      address: poolAddress!,
      abi,
      functionName: "mint",
      args: [sideEnum],
      value,
    });
  };

  const burn = async (side: "BULL" | "BEAR", shares: bigint) => {
    if (!enabled) throw new Error("No pool address provided");
    const sideEnum = side === "BULL" ? 0 : 1;

    return await writeContractAsync({
      address: poolAddress!,
      abi,
      functionName: "burn",
      args: [sideEnum, shares],
    });
  };

  const takeSnapshot = async () => {
    if (!enabled) throw new Error("No pool address provided");
    return await writeContractAsync({
      address: poolAddress!,
      abi,
      functionName: "takeSnapshot",
    });
  };

  const claimBull = async () => {
    if (!enabled) throw new Error("No pool address provided");
    return await writeContractAsync({
      address: poolAddress!,
      abi,
      functionName: "claimBull",
    });
  };

  const claimBear = async () => {
    if (!enabled) throw new Error("No pool address provided");
    return await writeContractAsync({
      address: poolAddress!,
      abi,
      functionName: "claimBear",
    });
  };

  return {
    mint,
    burn,
    takeSnapshot,
    claimBull,
    claimBear,
  };
}
