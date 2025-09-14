'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import './globals.css'
import { createAppKit, AppKitProvider } from '@reown/appkit/react'
import { EthersAdapter } from '@reown/appkit-adapter-ethers'
import { mainnet, arbitrum, polygon, baseSepolia, bscTestnet } from '@reown/appkit/networks'
import { AppContext } from '../context/AppContext';
import Header from '../components/Header';


const projectId = process.env.NEXT_PUBLIC_PROJECT_ID
const ethersAdapter = new EthersAdapter()

const metadata = {
  name: 'CryptoFantasy',
  description: 'Crypto Fantasy Contest Platform',
  url: 'https://dream-sixty-nine.vercel.app/',
  icons: ['https://avatars.githubusercontent.com/u/37784886']
}

createAppKit({
  adapters: [ethersAdapter],
  projectId,
  networks: [bscTestnet, mainnet, arbitrum, polygon, baseSepolia], // Put bscTestnet first
  defaultNetwork: bscTestnet, // Start on BSC Testnet
  metadata: metadata,
  features: {
    analytics: true,
    email: true,
    socials: ['google', 'x', 'github', 'discord', 'apple', 'facebook'],
    emailShowWallets: true,
  },
  enableWalletConnect: true,
  enableInjected: true,
  enableEIP6963: true,
  enableCoinbase: true,
  themeMode: 'dark',
  themeVariables: {
    '--w3m-accent': '#3b82f6',
    '--w3m-border-radius-master': '8px',
  }
})

export default function RootLayout({ children }) {
  const router = useRouter();

  const handleNavigate = (page) => {
    const pagePath = page.toLowerCase().replace(' ', '-');
    if (page === 'polymarket') {
      router.push('/polymarket');
    } else if (page === 'contests') {
      router.push('/');
    } else {
      router.push(`/${pagePath}`);
    }
  };

  return (
    <html lang="en">
      <body>
        <AppContext.Provider value={{ handleNavigate }}>
          <div>
            <Header onMenuItemClick={handleNavigate} />
            <main>
              {children}
            </main>
          </div>
        </AppContext.Provider>
      </body>
    </html>
  )
}
