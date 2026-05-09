import { TokenTransaction, BlockchainData, VPNNode } from '@/types';
import { supabase, createTokenTransaction } from '@/services/supabase';
import { BLOCKCHAIN_CONFIG } from '@/constants/protocols';

export interface TokenReward {
  nodeId: string;
  userId?: string;
  amount: string;
  type: 'bandwidth' | 'uptime' | 'quality' | 'community' | 'referral';
  metrics: {
    bandwidthBytes: number;
    uptimeMs: number;
    qualityScore: number;
    communityScore: number;
  };
  timestamp: Date;
  transactionHash?: string;
}

export interface StakingPool {
  id: string;
  name: string;
  description: string;
  totalStaked: string;
  apy: number;
  lockPeriod: number;
  minStake: string;
  maxStake: string;
  isActive: boolean;
  stakers: Map<string, Staker>;
}

export interface Staker {
  address: string;
  amount: string;
  stakedAt: Date;
  lockPeriod: number;
  rewards: string;
  lastRewardCalculation: Date;
}

export interface GovernanceProposal {
  id: string;
  title: string;
  description: string;
  proposer: string;
  type: 'protocol_upgrade' | 'parameter_change' | 'funding' | 'community';
  votingPower: string;
  votesFor: string;
  votesAgainst: string;
  votingDeadline: Date;
  executed: boolean;
  quorum: number;
}

export class TokenIncentiveSystem {
  private blockchainData: BlockchainData;
  private stakingPools: Map<string, StakingPool> = new Map();
  private governanceProposals: Map<string, GovernanceProposal> = new Map();
  private rewardRate = {
    bandwidth: 0.000000001, // 1 token per GB
    uptime: 0.00000001,     // 1 token per hour per MB
    quality: 0.1,          // 0.1 tokens per quality point
    community: 0.05,        // 0.05 tokens per community point
    referral: 100          // 100 tokens per referral
  };
  private isInitialized = false;
  private rewardCalculationInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.blockchainData = {
      contractAddress: BLOCKCHAIN_CONFIG.TOKEN_CONTRACTS.REWARDS,
      network: 'ethereum',
      totalSupply: '1000000000', // 1 billion tokens
      circulatingSupply: '100000000',  // 100 million circulating
      stakingPool: BLOCKCHAIN_CONFIG.TOKEN_CONTRACTS.STAKING,
      governanceEnabled: true,
      lastBlock: 0,
      gasPrice: '20000000000' // 20 gwei
    };

    this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      await this.initializeStakingPools();
      await this.loadExistingTransactions();
      this.startRewardCalculation();
      this.isInitialized = true;
      console.log('Token Incentive System initialized');
    } catch (error) {
      console.error('Failed to initialize Token Incentive System:', error);
    }
  }

  private async initializeStakingPools(): Promise<void> {
    const pools: StakingPool[] = [
      {
        id: 'node_operator_pool',
        name: 'Node Operator Pool',
        description: 'Stake tokens to become a node operator',
        totalStaked: '0',
        apy: 0.15, // 15% APY
        lockPeriod: 30 * 24 * 60 * 60 * 1000, // 30 days
        minStake: '1000',
        maxStake: '1000000',
        isActive: true,
        stakers: new Map()
      },
      {
        id: 'liquidity_provider_pool',
        name: 'Liquidity Provider Pool',
        description: 'Provide liquidity for token swaps',
        totalStaked: '0',
        apy: 0.08, // 8% APY
        lockPeriod: 7 * 24 * 60 * 60 * 1000, // 7 days
        minStake: '100',
        maxStake: '500000',
        isActive: true,
        stakers: new Map()
      },
      {
        id: 'governance_pool',
        name: 'Governance Pool',
        description: 'Stake tokens for voting rights',
        totalStaked: '0',
        apy: 0.05, // 5% APY
        lockPeriod: 1 * 24 * 60 * 60 * 1000, // 1 day
        minStake: '10',
        maxStake: '1000000',
        isActive: true,
        stakers: new Map()
      }
    ];

    pools.forEach(pool => {
      this.stakingPools.set(pool.id, pool);
    });
  }

  private async loadExistingTransactions(): Promise<void> {
    // Load existing transactions from database
    console.log('Loading existing token transactions');
  }

  private startRewardCalculation(): void {
    this.rewardCalculationInterval = setInterval(async () => {
      await this.calculateAndDistributeRewards();
    }, 60 * 60 * 1000); // Calculate rewards every hour
  }

  public async rewardNodeOperator(
    nodeId: string,
    bandwidthBytes: number,
    uptimeMs: number,
    qualityScore: number
  ): Promise<TokenTransaction | null> {
    if (!this.isInitialized) {
      throw new Error('Token Incentive System not initialized');
    }

    try {
      // Calculate rewards
      const bandwidthReward = bandwidthBytes * this.rewardRate.bandwidth;
      const uptimeReward = (uptimeMs / (1000 * 60 * 60)) * this.rewardRate.uptime;
      const qualityReward = qualityScore * this.rewardRate.quality;
      
      const totalReward = bandwidthReward + uptimeReward + qualityReward;

      if (totalReward <= 0) {
        return null;
      }

      // Create reward transaction
      const transaction = await this.createRewardTransaction({
        nodeId,
        amount: totalReward.toString(),
        type: 'reward',
        metrics: {
          bandwidthBytes,
          uptimeMs,
          qualityScore,
          communityScore: 0
        },
        timestamp: new Date()
      });

      console.log(`Rewarded node ${nodeId} with ${totalReward} tokens`);
      return transaction;
    } catch (error) {
      console.error('Failed to reward node operator:', error);
      return null;
    }
  }

  public async rewardCommunityContributor(
    userId: string,
    communityScore: number,
    contributionType: 'review' | 'report' | 'referral' | 'development'
  ): Promise<TokenTransaction | null> {
    try {
      let reward = 0;
      
      switch (contributionType) {
        case 'review':
          reward = communityScore * this.rewardRate.community;
          break;
        case 'report':
          reward = communityScore * this.rewardRate.community * 2;
          break;
        case 'referral':
          reward = this.rewardRate.referral;
          break;
        case 'development':
          reward = communityScore * this.rewardRate.community * 5;
          break;
      }

      if (reward <= 0) {
        return null;
      }

      const transaction = await this.createRewardTransaction({
        userId,
        amount: reward.toString(),
        type: 'reward',
        metrics: {
          bandwidthBytes: 0,
          uptimeMs: 0,
          qualityScore: 0,
          communityScore
        },
        timestamp: new Date()
      });

      console.log(`Rewarded user ${userId} with ${reward} tokens for ${contributionType}`);
      return transaction;
    } catch (error) {
      console.error('Failed to reward community contributor:', error);
      return null;
    }
  }

  public async penalizeNodeOperator(
    nodeId: string,
    penaltyType: 'downtime' | 'poor_quality' | 'malicious_activity',
    severity: 'low' | 'medium' | 'high' | 'critical'
  ): Promise<TokenTransaction | null> {
    try {
      let penalty = 0;
      
      switch (penaltyType) {
        case 'downtime':
          penalty = severity === 'critical' ? 1000 : severity === 'high' ? 500 : severity === 'medium' ? 100 : 50;
          break;
        case 'poor_quality':
          penalty = severity === 'critical' ? 2000 : severity === 'high' ? 1000 : severity === 'medium' ? 200 : 100;
          break;
        case 'malicious_activity':
          penalty = severity === 'critical' ? 10000 : severity === 'high' ? 5000 : severity === 'medium' ? 1000 : 500;
          break;
      }

      if (penalty <= 0) {
        return null;
      }

      const transaction = await this.createRewardTransaction({
        nodeId,
        amount: penalty.toString(),
        type: 'penalty',
        metrics: {
          bandwidthBytes: 0,
          uptimeMs: 0,
          qualityScore: 0,
          communityScore: 0
        },
        timestamp: new Date()
      });

      console.log(`Penalized node ${nodeId} with ${penalty} tokens for ${penaltyType}`);
      return transaction;
    } catch (error) {
      console.error('Failed to penalize node operator:', error);
      return null;
    }
  }

  private async createRewardTransaction(reward: TokenReward): Promise<TokenTransaction | null> {
    try {
      const transactionData = {
        from_address: '0x0000000000000000000000000000000000000000', // Burn address for rewards
        to_address: await this.getNodeOperatorAddress(reward.nodeId),
        amount: reward.amount,
        transaction_type: reward.type,
        blockchain_network: this.blockchainData.network,
        block_number: this.blockchainData.lastBlock,
        transaction_hash: await this.generateTransactionHash(),
        gas_price: this.blockchainData.gasPrice,
        status: 'pending',
        metadata: {
          nodeId: reward.nodeId,
          userId: reward.userId,
          rewardType: reward.type,
          metrics: reward.metrics,
          timestamp: reward.timestamp.toISOString()
        }
      };

      const { data, error } = await createTokenTransaction(transactionData);

      if (error || !data) {
        throw new Error(error?.message || 'Failed to create transaction');
      }

      // Simulate blockchain confirmation
      setTimeout(async () => {
        await this.confirmTransaction(data.id);
      }, 5000);

      return this.mapDatabaseTransaction(data);
    } catch (error) {
      console.error('Failed to create reward transaction:', error);
      return null;
    }
  }

  private async getNodeOperatorAddress(nodeId: string): Promise<string> {
    // Generate or retrieve the node operator's wallet address
    return `0x${nodeId.replace(/-/g, '').substring(0, 40).padEnd(40, '0')}`;
  }

  private async generateTransactionHash(): Promise<string> {
    // Generate a mock transaction hash
    return '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
  }

  private async confirmTransaction(transactionId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('token_transactions')
        .update({
          status: 'confirmed',
          confirmed_at: new Date().toISOString()
        })
        .eq('id', transactionId);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to confirm transaction:', error);
    }
  }

  private mapDatabaseTransaction(dbTransaction: any): TokenTransaction {
    return {
      id: dbTransaction.id,
      from: dbTransaction.from_address,
      to: dbTransaction.to_address,
      amount: dbTransaction.amount,
      type: dbTransaction.transaction_type,
      blockchainNetwork: dbTransaction.blockchain_network,
      blockNumber: dbTransaction.block_number,
      transactionHash: dbTransaction.transaction_hash,
      gasUsed: dbTransaction.gas_used,
      status: dbTransaction.status,
      createdAt: new Date(dbTransaction.created_at),
      confirmedAt: dbTransaction.confirmed_at ? new Date(dbTransaction.confirmed_at) : undefined
    };
  }

  public async stakeTokens(
    address: string,
    amount: string,
    poolId: string,
    lockPeriod?: number
  ): Promise<boolean> {
    try {
      const pool = this.stakingPools.get(poolId);
      if (!pool || !pool.isActive) {
        throw new Error('Invalid or inactive staking pool');
      }

      const stakeAmount = parseFloat(amount);
      if (stakeAmount < parseFloat(pool.minStake) || stakeAmount > parseFloat(pool.maxStake)) {
        throw new Error('Amount outside staking limits');
      }

      const actualLockPeriod = lockPeriod || pool.lockPeriod;

      // Create staking transaction
      const staker: Staker = {
        address,
        amount,
        stakedAt: new Date(),
        lockPeriod: actualLockPeriod,
        rewards: '0',
        lastRewardCalculation: new Date()
      };

      pool.stakers.set(address, staker);
      pool.totalStaked = (parseFloat(pool.totalStaked) + stakeAmount).toString();

      console.log(`Staked ${amount} tokens from ${address} to pool ${poolId}`);
      return true;
    } catch (error) {
      console.error('Failed to stake tokens:', error);
      return false;
    }
  }

  public async unstakeTokens(address: string, poolId: string): Promise<boolean> {
    try {
      const pool = this.stakingPools.get(poolId);
      if (!pool) {
        throw new Error('Staking pool not found');
      }

      const staker = pool.stakers.get(address);
      if (!staker) {
        throw new Error('No stake found for this address');
      }

      const lockPeriodExpired = Date.now() - staker.stakedAt.getTime() >= staker.lockPeriod;
      if (!lockPeriodExpired) {
        throw new Error('Lock period has not expired');
      }

      // Calculate final rewards
      const finalRewards = await this.calculateStakingRewards(staker, pool);

      // Remove stake
      pool.stakers.delete(address);
      pool.totalStaked = (parseFloat(pool.totalStaked) - parseFloat(staker.amount)).toString();

      // Create reward transaction
      await this.createRewardTransaction({
        nodeId: '',
        amount: finalRewards,
        type: 'unstake',
        metrics: {
          bandwidthBytes: 0,
          uptimeMs: 0,
          qualityScore: 0,
          communityScore: 0
        },
        timestamp: new Date()
      });

      console.log(`Unstaked tokens from ${address} with ${finalRewards} rewards`);
      return true;
    } catch (error) {
      console.error('Failed to unstake tokens:', error);
      return false;
    }
  }

  private async calculateStakingRewards(staker: Staker, pool: StakingPool): Promise<string> {
    const stakedAmount = parseFloat(staker.amount);
    const stakingDuration = (Date.now() - staker.stakedAt.getTime()) / (1000 * 60 * 60 * 24 * 365); // years
    const rewards = stakedAmount * pool.apy * stakingDuration;
    return rewards.toString();
  }

  public async createGovernanceProposal(
    proposer: string,
    title: string,
    description: string,
    type: GovernanceProposal['type'],
    votingPower: string
  ): Promise<GovernanceProposal | null> {
    try {
      const proposal: GovernanceProposal = {
        id: `proposal_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`,
        title,
        description,
        proposer,
        type,
        votingPower,
        votesFor: '0',
        votesAgainst: '0',
        votingDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        executed: false,
        quorum: 0.51 // 51% quorum
      };

      this.governanceProposals.set(proposal.id, proposal);
      console.log(`Created governance proposal: ${title}`);
      return proposal;
    } catch (error) {
      console.error('Failed to create governance proposal:', error);
      return null;
    }
  }

  public async voteOnProposal(
    proposalId: string,
    voter: string,
    vote: 'for' | 'against',
    votingPower: string
  ): Promise<boolean> {
    try {
      const proposal = this.governanceProposals.get(proposalId);
      if (!proposal) {
        throw new Error('Proposal not found');
      }

      if (proposal.votingDeadline < new Date()) {
        throw new Error('Voting deadline has passed');
      }

      if (proposal.executed) {
        throw new Error('Proposal has already been executed');
      }

      // Update vote counts
      if (vote === 'for') {
        proposal.votesFor = (parseFloat(proposal.votesFor) + parseFloat(votingPower)).toString();
      } else {
        proposal.votesAgainst = (parseFloat(proposal.votesAgainst) + parseFloat(votingPower)).toString();
      }

      console.log(`Voted ${vote} on proposal ${proposalId} with ${votingPower} voting power`);
      return true;
    } catch (error) {
      console.error('Failed to vote on proposal:', error);
      return false;
    }
  }

  private async calculateAndDistributeRewards(): Promise<void> {
    try {
      console.log('Calculating and distributing rewards...');
      
      // Calculate staking rewards
      for (const pool of this.stakingPools.values()) {
        if (pool.isActive) {
          await this.distributeStakingRewards(pool);
        }
      }

      // Check governance proposals for execution
      await this.checkGovernanceProposals();
    } catch (error) {
      console.error('Failed to calculate rewards:', error);
    }
  }

  private async distributeStakingRewards(pool: StakingPool): Promise<void> {
    for (const [address, staker] of pool.stakers) {
      const rewards = await this.calculateStakingRewards(staker, pool);
      staker.rewards = rewards;
      staker.lastRewardCalculation = new Date();
    }
  }

  private async checkGovernanceProposals(): Promise<void> {
    const now = new Date();
    
    for (const proposal of this.governanceProposals.values()) {
      if (!proposal.executed && proposal.votingDeadline < now) {
        const totalVotes = parseFloat(proposal.votesFor) + parseFloat(proposal.votesAgainst);
        const quorumMet = totalVotes >= parseFloat(proposal.votingPower) * proposal.quorum;
        const passed = parseFloat(proposal.votesFor) > parseFloat(proposal.votesAgainst);

        if (quorumMet && passed) {
          await this.executeProposal(proposal);
        }
      }
    }
  }

  private async executeProposal(proposal: GovernanceProposal): Promise<void> {
    proposal.executed = true;
    console.log(`Executed governance proposal: ${proposal.title}`);
    
    // In a real implementation, this would execute the proposal's actions
    // For now, we just mark it as executed
  }

  public getTokenStats(): {
    totalSupply: string;
    circulatingSupply: string;
    stakedAmount: string;
    apy: number;
    activeStakers: number;
    governanceProposals: number;
  } {
    let totalStaked = '0';
    let activeStakers = 0;

    for (const pool of this.stakingPools.values()) {
      totalStaked = (parseFloat(totalStaked) + parseFloat(pool.totalStaked)).toString();
      activeStakers += pool.stakers.size;
    }

    const avgApy = Array.from(this.stakingPools.values())
      .filter(p => p.isActive)
      .reduce((sum, p) => sum + p.apy, 0) / this.stakingPools.size;

    return {
      totalSupply: this.blockchainData.totalSupply,
      circulatingSupply: this.blockchainData.circulatingSupply,
      stakedAmount: totalStaked,
      apy: avgApy,
      activeStakers,
      governanceProposals: this.governanceProposals.size
    };
  }

  public getStakingPools(): StakingPool[] {
    return Array.from(this.stakingPools.values());
  }

  public getGovernanceProposals(): GovernanceProposal[] {
    return Array.from(this.governanceProposals.values());
  }

  public updateRewardRates(rates: Partial<typeof this.rewardRate>): void {
    this.rewardRate = { ...this.rewardRate, ...rates };
  }

  public cleanup(): void {
    if (this.rewardCalculationInterval) {
      clearInterval(this.rewardCalculationInterval);
    }
    
    this.stakingPools.clear();
    this.governanceProposals.clear();
  }
}

export const tokenIncentiveSystem = new TokenIncentiveSystem();
