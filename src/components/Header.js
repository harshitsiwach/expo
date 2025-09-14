'use client';

import { useAppKit, useAppKitAccount, useAppKitProvider } from '@reown/appkit/react';
import { useState, useRef, useEffect, useContext } from 'react';
import { BrowserProvider, ethers } from 'ethers';
import erc20Abi from '../abi/erc20Abi.json';
import { AppContext } from '../context/AppContext';

export default function Header() {
  const { handleNavigate } = useContext(AppContext);
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider('eip155');
  const [barStyle, setBarStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const [tokenBalance, setTokenBalance] = useState(null);
  const [isFetchingBalance, setIsFetchingBalance] = useState(false);
  const headerRef = useRef(null);
  const itemRefs = useRef([]);

  const menuItems = [
    { name: 'Contest' },
    { name: 'Ranking' },
    { name: 'Latest' },
    { name: 'My Team' },
    { name: 'Polymarket' },
    { name: 'Hyperliquid' },
  ];

  const handleMenuItemEnter = (index) => {
    const item = itemRefs.current[index];
    if (item) {
      setBarStyle({
        left: item.offsetLeft,
        width: item.offsetWidth,
        opacity: 1,
      });
    }
  };

  const hideBar = () => {
    setBarStyle(prev => ({ ...prev, opacity: 0 }));
  };

  // Function to fetch ERC20 token balance
  const fetchTokenBalance = async () => {
    // Get token address from environment variable
    const tokenAddress = process.env.NEXT_PUBLIC_ERC20_TOKEN_ADDRESS;
    
    if (!isConnected || !walletProvider || !tokenAddress) {
      return;
    }

    try {
      setIsFetchingBalance(true);
      const provider = new BrowserProvider(walletProvider);
      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();
      
      // Create contract instance
      const tokenContract = new ethers.Contract(tokenAddress, erc20Abi, signer);
      
      // Fetch balance
      const balance = await tokenContract.balanceOf(signerAddress);
      
      // Get token decimals (most tokens use 18, but not all)
      let decimals = 18;
      try {
        decimals = await tokenContract.decimals();
      } catch (decimalsError) {
        console.warn("Could not fetch decimals, using default 18:", decimalsError);
      }
      
      // Format balance
      const formattedBalance = ethers.formatUnits(balance, decimals);
      
      setTokenBalance(formattedBalance);
    } catch (error) {
      console.error("Error fetching token balance:", error);
      setTokenBalance(null);
    } finally {
      setIsFetchingBalance(false);
    }
  };

  // Fetch balance when wallet is connected
  useEffect(() => {
    if (isConnected) {
      fetchTokenBalance();
    } else {
      setTokenBalance(null);
    }
  }, [isConnected, walletProvider]);

  return (
    <header className="bg-gray-900 text-white p-4 sticky top-0 z-50">
      <div
        ref={headerRef}
        className="container relative mx-auto flex justify-between items-center"
        onMouseLeave={hideBar}
      >
        <h1 className="bold-heading" onMouseEnter={hideBar}>Leagues.Fun</h1>

        <div className="flex justify-center items-center space-x-16">
          {menuItems.map((item, index) => (
            <button
              key={item.name}
              ref={el => itemRefs.current[index] = el}
              className="menu-item z-10"
              onMouseEnter={() => handleMenuItemEnter(index)}
              onClick={() => handleNavigate(item.name === 'Contest' ? 'contests' : item.name === 'Polymarket' ? 'polymarket' : item.name)}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-6">
          {isConnected && tokenBalance !== null && (
            <button className="glowing-button text-white font-bold py-2 px-4 rounded-full text-sm">
              {isFetchingBalance ? 'Loading...' : ` ${tokenBalance}`}
            </button>
          )}
          {isConnected ? (
            <button
              onClick={() => open()}
              className="glowing-button flex items-center space-x-2 text-white font-bold py-2 px-4 rounded-full"
              aria-label="Open wallet modal"
              onMouseEnter={hideBar}
            >
              <span>{`${address.slice(0, 6)}...${address.slice(-4)}`}</span>
            </button>
          ) : (
            <button
              onClick={() => open()}
              className="glowing-button text-white font-bold py-2 px-4 rounded-full"
              onMouseEnter={hideBar}
            >
              Connect Wallet
            </button>
          )}
          <div className="w-10 h-10 bg-gray-700 rounded-full" onMouseEnter={hideBar}></div>
        </div>

        <div className="sliding-bar" style={{ ...barStyle }} />
      </div>
    </header>
  );
}