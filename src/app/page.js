'use client';

import { useState, useEffect, useRef, useContext } from 'react';
import { useAppKitProvider } from '@reown/appkit/react';
import { BrowserProvider, Contract, formatUnits, ethers  } from 'ethers';
import { supabase } from '../utils/supabase';
import abi from '../abi/abi.json';
import erc20Abi from '../abi/erc20Abi.json';
import TokenCard from '../components/TokenCard';
import ContestCard from '../components/ContestCard';
import TokensTable from '../components/TokensTable';
import TeamSelectionPanel from '../components/TeamSelectionPanel';
import CaptainSelectionModal from '../components/CaptainSelectionModal';
import ContestSelectionModal from '../components/ContestSelectionModal';
import Marquee from '../components/Marquee';
import MyTeam from '../components/MyTeam';
import Ranking from '../components/Ranking';
import { AppContext } from '../context/AppContext';
import '../components/Marquee.css';

const tokenData = [
  { name: 'Bitcoin', symbol: 'BTC', price: '$56,623.54', change: '+1.45%' },
  { name: 'Ethereum', symbol: 'ETH', price: '$4,231.89', change: '-0.52%' },
  { name: 'Tether', symbol: 'USDT', price: '$1.00', change: '+0.01%' },
  { name: 'BNB', symbol: 'BNB', price: '$632.12', change: '+2.18%' },
  { name: 'Solana', symbol: 'SOL', price: '$245.67', change: '-3.45%' },
  { name: 'Cardano', symbol: 'ADA', price: '$2.15', change: '+0.89%' },
  { name: 'XRP', symbol: 'XRP', price: '$1.05', change: '+1.23%' },
  { name: 'Polkadot', symbol: 'DOT', price: '$28.45', change: '-2.11%' },
  { name: 'Dogecoin', symbol: 'DOGE', price: '$0.25', change: '+5.67%' },
  { name: 'Avalanche', symbol: 'AVAX', price: '$68.90', change: '-1.89%' },
];


export default function Home() {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedTokens, setSelectedTokens] = useState([]);
  const [teamName, setTeamName] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isContestModalOpen, setIsContestModalOpen] = useState(false);
  const [contests, setContests] = useState([]);
  const [useMarquee, setUseMarquee] = useState(false);
  const [tableTokenData, setTableTokenData] = useState([]);
  const contestContainerRef = useRef(null);
  const { walletProvider } = useAppKitProvider('eip155');

  useEffect(() => {
    const handleChainChanged = () => {
      window.location.reload();
    };

    if (window.ethereum) {
      window.ethereum.on('chainChanged', handleChainChanged);
    }

    const fetchContests = async () => {
      // Use public provider for fetching contests (no wallet needed)
      const provider = new ethers.JsonRpcProvider('https://data-seed-prebsc-1-s1.binance.org:8545/');
      const contractAddress = '0xa80700e570CE8652F001A23B77AC9353413525fC';
      const contract = new Contract(contractAddress, abi, provider);

      try {
        const activeContestIds = await contract.getActiveContestIds();
        const contestDetails = await Promise.all(
          activeContestIds.map(id => contract.getContestDetails(id))
        );

        const formattedContests = contestDetails.map((contest, index) => ({
          id: activeContestIds[index],
          name: contest.name,
          sport: contest.sport,
          prizePool: formatUnits(contest.prizePool, 18),
          winners: 10,
          progress: (Number(contest.currentParticipants) / Number(contest.maxParticipants)) * 100,
          teamsLeft: contest.maxParticipants - contest.currentParticipants,
          totalTeams: contest.maxParticipants,
        }));

        setContests(formattedContests);
      } catch (error) {
        console.error("Error fetching contests:", error);
      }

      if (contestContainerRef.current) {
        const containerWidth = contestContainerRef.current.offsetWidth;
        const contentWidth = contestContainerRef.current.scrollWidth;
        setUseMarquee(contentWidth > containerWidth);
      }
    };

    const fetchTokenPrices = async () => {
      try {
        const response = await fetch('/api/tokens');
        const data = await response.json();

        if (data.success) {
          const updatedTokens = data.data.map(token => ({
            name: token.baseAsset,
            symbol: token.symbol,
            price: token.price ? `${token.price.toFixed(2)}` : '$0.00',
            change: token.priceChangePercent ? `${token.priceChangePercent.toFixed(2)}%` : '0.00%',
            logo: token.logo,
          }));
          setTableTokenData(updatedTokens);
        } else {
          console.error("API returned unsuccessful response:", data);
          // Use mock data as fallback
          setTableTokenData(tokenData);
        }
      } catch (error) {
        console.error("Error fetching token prices:", error);
        // Use mock data as fallback
        setTableTokenData(tokenData);
      }
    };

    fetchContests();
    fetchTokenPrices();

    // Cleanup event listener
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  const handleAddToTeam = (token, trade) => {
    if (selectedTokens.length >= 5) {
      alert("You can only add up to 5 players in your team.");
      return;
    }
    const newToken = { ...token, trade };
    setSelectedTokens(prevTokens => {
      const existingTokenIndex = prevTokens.findIndex(t => t.name === newToken.name && t.symbol === newToken.symbol);

      if (existingTokenIndex !== -1) {
        const updatedTokens = [...prevTokens];
        updatedTokens[existingTokenIndex] = newToken;
        return updatedTokens;
      } else {
        return [...prevTokens, newToken];
      }
    });
    setIsPanelOpen(true);
  };
  const handleClosePanel = () => {
    setIsPanelOpen(false);
  };

  const handleRemoveToken = (tokenToRemove) => {
    setSelectedTokens(prevTokens => prevTokens.filter(token => token.symbol !== tokenToRemove.symbol));
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSaveTeam = () => {
    handleCloseModal();
    setIsContestModalOpen(true);
  };

  const handleSubmitTeam = async (contestId) => {
  console.log("handleSubmitTeam called with contestId:", contestId);
  
  // Check if wallet provider is available
  if (!walletProvider) {
    alert("Please connect your wallet first.");
    setIsContestModalOpen(false);
    return;
  }
  
  // Check if user is on the correct network (BSC Testnet)
  if (!window.ethereum) {
    alert("Please install MetaMask or another Ethereum-compatible wallet.");
    setIsContestModalOpen(false);
    return;
  }

  let chainId;
  try {
    chainId = await window.ethereum.request({ method: 'eth_chainId' });
    console.log("Current chain ID:", chainId);
  } catch (error) {
    console.error("Error getting chain ID:", error);
    alert("Error connecting to wallet. Please try again.");
    setIsContestModalOpen(false);
    return;
  }

  if (chainId !== '0x61') {
    alert("Please switch to BSC Testnet network in your wallet.");
    setIsContestModalOpen(false);
    return;
  }
  
  const provider = new BrowserProvider(walletProvider);
  const signer = await provider.getSigner();
  
  // Define contract addresses
  const contractAddress = '0xa80700e570CE8652F001A23B77AC9353413525fC';
  const paymentTokenAddress = '0x9b024b63fe5cce41536a152eF3E34f282EAbc2B6';
  
  const contract = new Contract(contractAddress, abi, signer);
  const paymentTokenContract = new Contract(paymentTokenAddress, erc20Abi, signer);

  const playerIds = selectedTokens.map(t => t.name);
  const predictions = selectedTokens.map(t => t.trade === 'positive');
  const captainToken = selectedTokens.find(t => t.isCaptain);
  const viceCaptainToken = selectedTokens.find(t => t.isViceCaptain);
  
  // Check if we have exactly 5 players
  let requiredTeamSize = 5;
  try {
    if (typeof contract.TEAM_SIZE === 'function') {
      const teamSizeBigNumber = await contract.TEAM_SIZE();
      requiredTeamSize = parseInt(teamSizeBigNumber.toString());
    }
  } catch (error) {
    console.log("Could not get TEAM_SIZE from contract, using default of 5");
  }
  
  if (selectedTokens.length !== requiredTeamSize) {
    alert(`Please select exactly ${requiredTeamSize} players for your team.`);
    setIsContestModalOpen(false);
    return;
  }
  
  // Check for duplicate player IDs
  const uniquePlayerIds = new Set(playerIds);
  if (uniquePlayerIds.size !== playerIds.length) {
    alert("Duplicate players are not allowed in a team.");
    setIsContestModalOpen(false);
    return;
  }
  
  // Check if captain and vice captain are selected
  if (!captainToken) {
    alert("Please select a captain.");
    setIsContestModalOpen(false);
    return;
  }
  
  if (!viceCaptainToken) {
    alert("Please select a vice captain.");
    setIsContestModalOpen(false);
    return;
  }
  
  // Check if captain and vice captain are in the player list
  if (!playerIds.includes(captainToken.name)) {
    alert("Captain must be one of the selected players.");
    setIsContestModalOpen(false);
    return;
  }
  
  if (!playerIds.includes(viceCaptainToken.name)) {
    alert("Vice captain must be one of the selected players.");
    setIsContestModalOpen(false);
    return;
  }
  
  const captain = captainToken.name;
  const viceCaptain = viceCaptainToken.name;

  if (captain === viceCaptain) {
    alert("Captain and Vice-Captain cannot be the same.");
    setIsContestModalOpen(false);
    return;
  }

  // Validate contest ID
  if (!contestId) {
    alert("Please select a valid contest.");
    setIsContestModalOpen(false);
    return;
  }
  
  let signerAddress;
  try {
    signerAddress = await signer.getAddress();
    console.log("Signer address:", signerAddress);
  } catch (error) {
    console.error("Error getting signer address:", error);
    alert("Error getting wallet address. Please check the console for details.");
    setIsContestModalOpen(false);
    return;
  }

  const approvalAmount = ethers.parseUnits("10", 18);

  try {      
    const allowance = await paymentTokenContract.allowance(signerAddress, contractAddress);
    console.log("Current allowance:", allowance);
      
    try {
      const approveTx = await paymentTokenContract.approve(contractAddress, approvalAmount);
      console.log("Approval transaction sent:", approveTx.hash);
      await approveTx.wait();
      console.log("Approval successful!");
    } catch (approvalError) {
      console.error("Approval transaction failed:", approvalError);
      console.log("Trying approval without gas estimation...");
      const approveTx = await paymentTokenContract.approve(contractAddress, approvalAmount);
      console.log("Approval transaction sent:", approveTx.hash);
      await approveTx.wait();
      console.log("Approval successful!");
    }
   
  } catch (error) {
    console.error("Error approving token:", error);
    
    let errorMessage = "Error approving token. Please check the console for details.";
    
    if (error.reason) {
      errorMessage = `Error approving token: ${error.reason}`;
    } else if (error.message) {
      errorMessage = `Error approving token: ${error.message}`;
    }
    
    alert(errorMessage);
    setIsContestModalOpen(false);
    return;
  }

  let receipt;
  try {
    console.log("Submitting team...");
    
    // Validate parameters before sending transaction
    if (contestId === undefined || contestId === null) {
      throw new Error("Invalid contest ID");
    }
    
    const contestIdBN = ethers.toBigInt(contestId);
    console.log("Contest ID:", contestIdBN.toString());
    
    if (!Array.isArray(playerIds) || playerIds.length === 0) {
      throw new Error("Player IDs must be a non-empty array");
    }
    
    if (!Array.isArray(predictions) || predictions.length !== playerIds.length) {
      throw new Error("Predictions array must match player IDs length");
    }
    
    if (!captain || typeof captain !== 'string') {
      throw new Error("Invalid captain");
    }
    
    if (!viceCaptain || typeof viceCaptain !== 'string') {
      throw new Error("Invalid vice captain");
    }
    
    // Validate all player IDs are strings
    for (let i = 0; i < playerIds.length; i++) {
      if (typeof playerIds[i] !== 'string') {
        throw new Error(`Invalid player ID at index ${i}: ${playerIds[i]}`);
      }
    }
    
    // Validate all predictions are booleans
    for (let i = 0; i < predictions.length; i++) {
      if (typeof predictions[i] !== 'boolean') {
        throw new Error(`Invalid prediction at index ${i}: ${predictions[i]}`);
      }
    }
    
    console.log("Estimating gas...");
    try {
      const gasEstimate = await contract.submitTeam.estimateGas(contestIdBN, playerIds, predictions, captain, viceCaptain);
      console.log("Estimated gas:", gasEstimate.toString());
      const gasLimit = (gasEstimate * 120n) / 100n;
      
      const tx = await contract.submitTeam(contestIdBN, playerIds, predictions, captain, viceCaptain, { gasLimit });
      console.log("Transaction sent:", tx.hash);
      receipt = await tx.wait();
      console.log("Team submitted successfully!");
    } catch (gasError) {
      console.error("Gas estimation failed:", gasError);
      console.log("Trying transaction without gas estimation...");
      const tx = await contract.submitTeam(contestIdBN, playerIds, predictions, captain, viceCaptain);
      console.log("Transaction sent:", tx.hash);
      receipt = await tx.wait();
      console.log("Team submitted successfully!");
    }
  } catch (error) {
    console.error("Error submitting team:", error);
    alert("Error submitting team to blockchain. Please try again.");
    setIsContestModalOpen(false);
    return;
  }

  // Convert any BigInt values to strings before sending to Supabase
  const convertBigInts = (obj) => {
    if (typeof obj === 'bigint') {
      return obj.toString();
    }
    if (obj && typeof obj === 'object' && !(obj instanceof Date)) {
      if (Array.isArray(obj)) {
        return obj.map(convertBigInts);
      }
      const newObj = {};
      for (const [key, value] of Object.entries(obj)) {
        newObj[key] = convertBigInts(value);
      }
      return newObj;
    }
    return obj;
  };

  // Get team_id_from_contract from the transaction receipt
  let teamIdFromContract = null;
  try {
    const teamSubmittedEvent = receipt.logs.find(log => {
      try {
        const parsedLog = contract.interface.parseLog(log);
        return parsedLog.name === 'TeamSubmitted';
      } catch (e) {
        return false;
      }
    });

    if (teamSubmittedEvent) {
      const parsedEvent = contract.interface.parseLog(teamSubmittedEvent);
      teamIdFromContract = parsedEvent.args.teamId ? parsedEvent.args.teamId.toString() : null;
      console.log("Team ID from contract:", teamIdFromContract);
    }
  } catch (eventError) {
    console.error("Error parsing team submission event:", eventError);
  }

  // Helper function to safely parse price
  const parsePrice = (priceStr) => {
    if (!priceStr) return null;
    if (typeof priceStr === 'number') return priceStr;
    const cleanPrice = priceStr.toString().replace(/[$,]/g, '');
    const parsed = parseFloat(cleanPrice);
    return isNaN(parsed) ? null : parsed;
  };

  // Helper function to safely parse percentage
  const parsePercentage = (percentStr) => {
    if (!percentStr) return null;
    if (typeof percentStr === 'number') return percentStr;
    const cleanPercent = percentStr.toString().replace(/%/g, '');
    const parsed = parseFloat(cleanPercent);
    return isNaN(parsed) ? null : parsed;
  };

  // Prepare team data with ALL required fields
  const teamData = {
    wallet_address: signerAddress,
    team_name: teamName || `Team-${Date.now()}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    contest_id: convertBigInts(contestId),
    transaction_hash: receipt.transactionHash,
    blockchain_confirmed: true,
    submission_type: 'BLOCKCHAIN',
    entry_fee_paid: true,
    captain_token_symbol: captainToken.symbol,
    vice_captain_token_symbol: viceCaptainToken.symbol,
    team_id_from_contract: teamIdFromContract ? parseInt(teamIdFromContract) : null
  };

  console.log("Team data being sent to Supabase:", teamData);

  const { data: newTeam, error: teamError } = await supabase
    .from('teams')
    .insert([teamData])
    .select();

  if (teamError) {
    console.error('Error inserting team:', teamError);
    alert(`Error saving team: ${teamError.message}`);
    return;
  }

  console.log("Team inserted successfully:", newTeam[0]);

  // Prepare team tokens data with ALL required fields
  const teamTokensData = selectedTokens.map((token, index) => ({
    team_id: newTeam[0].id,
    contest_id: convertBigInts(contestId),
    token_symbol: token.symbol,
    token_name: token.name,
    token_price: parsePrice(token.price),
    price_change_percent: parsePercentage(token.change),
    position: index + 1,
    prediction: token.trade,
    created_at: new Date().toISOString(),
    logo_url: token.logo || null,
    team_id_from_contract: teamIdFromContract ? parseInt(teamIdFromContract) : null
  }));

  console.log("Team tokens data being sent to Supabase:", teamTokensData);

  const { data: insertedTokens, error: tokensError } = await supabase
    .from('team_tokens')
    .insert(teamTokensData)
    .select();

  if (tokensError) {
    console.error('Error inserting team tokens:', tokensError);
    alert(`Error saving team tokens: ${tokensError.message}`);
    return;
  }

  console.log("Team tokens inserted successfully:", insertedTokens);

  // Show success message
  alert(`Team "${teamName || 'Team'}" submitted successfully! Transaction: ${receipt.transactionHash}`);
  
  // Reset form
  setSelectedTokens([]);
  setTeamName('');
  setIsContestModalOpen(false);
  setIsPanelOpen(false);
};


  return (
    <div className="bg-gray-900 min-h-screen flex">
      <main
        className="p-8 flex-grow overflow-x-auto"
        style={{
          transition: 'width 0.3s ease-in-out',
          width: isPanelOpen ? 'calc(100% - 24rem)' : '100%',
        }}
      >
        <>
          <div className="text-white text-center mb-8">
            <h1 className="text-5xl font-bold">Make your Dream Team</h1>
            <h1 className="text-5xl font-bold">and Join Contests</h1>
            <p className="mt-4 text-gray-400">Bet on cryptocurrencies with ease, security, and advanced features on our cutting-edge platform.</p>
            <div className="mt-6">
              <div className="pill-element">Future of crypto betting</div>
            </div>
          </div>
          <div className="mb-8">
            <div className="pill-element">Live content</div>
          </div>
          <div ref={contestContainerRef} className="pb-4 mb-8">
            {useMarquee ? (
              <Marquee>
                <div className="flex space-x-8">
                  {contests.map((contest, index) => (
                    <ContestCard key={index} contest={contest} />
                  ))}
                </div>
              </Marquee>
            ) : (
              <div className="flex space-x-8">
                {contests.map((contest, index) => (
                  <ContestCard key={index} contest={contest} />
                ))}
              </div>
            )}
          </div>
          <TokensTable tokens={tableTokenData} onAddToTeam={handleAddToTeam} isPanelOpen={isPanelOpen} />
        </>
      </main>
      <TeamSelectionPanel
        isOpen={isPanelOpen}
        onClose={handleClosePanel}
        selectedTokens={selectedTokens}
        teamName={teamName}
        setTeamName={setTeamName}
        onDone={handleOpenModal}
        onRemoveToken={handleRemoveToken}
      />
      <CaptainSelectionModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        selectedTokens={selectedTokens}
        onProceed={handleSaveTeam}
      />
      <ContestSelectionModal
        isOpen={isContestModalOpen}
        onClose={() => setIsContestModalOpen(false)}
        contests={contests}
        onSelectContest={handleSubmitTeam}
      />
    </div>
  );
}
