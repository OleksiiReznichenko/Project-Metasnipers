// Landing page content, based on the copy of the original Figma design.
// Feature texts describe the original 2023 MetaSniper app; this website is a
// portfolio restoration and doesn't provide those features.
// Text between asterisks is rendered in the accent (red) colour.

import babyShiba from '@/assets/img/Landing/nft/baby-shiba.webp'
import darkApe from '@/assets/img/Landing/nft/dark-ape.webp'
import hooded from '@/assets/img/Landing/nft/hooded.webp'
import mask from '@/assets/img/Landing/nft/mask.webp'
import quickTasks from '@/assets/img/Landing/benefits/quick-tasks.webp'
import secureStorage from '@/assets/img/Landing/benefits/secure-storage.webp'
import support from '@/assets/img/Landing/benefits/support.webp'
import updates from '@/assets/img/Landing/benefits/updates.webp'
import ikehaya1 from '@/assets/img/Landing/results/ikehaya-pass-1.webp'
import ikehaya2 from '@/assets/img/Landing/results/ikehaya-pass-2.webp'
import honk from '@/assets/img/Landing/results/honk.webp'
import luckypunx from '@/assets/img/Landing/results/luckypunx.webp'

export interface Topic {
    title: string;
    text: string;
}

export interface NftCardData {
    image: string;
    name: string;
    number: string;
    price: string;
    last: string;
    likes: number;
}

export interface Benefit {
    title: string;
    text: string;
    image: string;
    imageAlt: string;
    to: string;
}

export interface ResultCard {
    image: string;
    alt: string;
}

export const tabletTopics: Topic[] = [
    { title: 'Bulk OpenSea *offers*', text: 'Send hundreds of offers in a few clicks.' },
    { title: 'OpenSea *listings sniper*', text: 'Snipe every listing below the price you set.' },
    { title: 'OpenSea *Autosniper*', text: 'Fully automated OpenSea sniping: set a price and let the bot do the rest, with no manual confirmations.' },
];

export const robotTopics: Topic[] = [
    { title: '*Conditional* tasks', text: 'Trigger tasks on contract conditions, e.g. paused == false.' },
    { title: '*Flipstate* task', text: 'Mint in the block where the sale goes live to cut costs, with an automatic speed-up if the transaction misses it.' },
    { title: '*Compatibility*', text: 'Works with the Blocknative API and with proxy contracts.' },
    { title: 'Wallet *management*', text: 'Consolidate NFTs into one wallet\nConsolidate ETH into one wallet\nDisperse ETH across multiple wallets' },
];

export const laptopTopics: Topic[] = [
    { title: '*Automated* bids', text: 'MetaSniper places bids on NFTs automatically, based on the criteria you set: maximum price, end time and more.' },
    { title: 'Integrated *rarity ranks*', text: 'See the rarity rank of new sales and listings right on OpenSea, without switching tabs or windows.' },
    { title: '*Quicksnipe*', text: 'Buy listings straight from the activity page, skipping extra screens and clicks to stay one step ahead.' },
];

export const blockchainText = 'Connects to blockchain networks such as Ethereum, Polygon and Canto, and to marketplaces such as OpenSea, Blur and X2Y2. List NFTs from multiple wallets in a few clicks.';

// Example collectible cards around the hero character. Names, numbers and
// prices (in ETH) are fictional and only illustrate the card design.
export const heroCards: Record<'hooded' | 'mask' | 'babyShiba' | 'darkApe', NftCardData> = {
    hooded: { image: hooded, name: 'Shadow Ronin', number: '2417', price: '0.64', last: '0.58', likes: 87 },
    mask: { image: mask, name: 'Spike Mask', number: '0981', price: '0.31', last: '0.27', likes: 54 },
    babyShiba: { image: babyShiba, name: 'Baby Shiba', number: '4096', price: '1.25', last: '1.10', likes: 212 },
    darkApe: { image: darkApe, name: 'Dark Ape', number: '1837', price: '3.90', last: '3.45', likes: 341 },
};

export const benefits: Benefit[] = [
    {
        title: 'NFT minting *quick tasks*',
        text: 'Copy a mint transaction from Etherscan, or start one from your Discord server on the fly.',
        image: quickTasks,
        imageAlt: 'Glossy black 3D planet with a ring',
        to: '/mintToken',
    },
    {
        title: '*Secure* storage',
        text: 'Wallet security comes first: wallets and private keys stay on your computer, fully encrypted.',
        image: secureStorage,
        imageAlt: 'Glossy black 3D sphere surrounded by cubes',
        to: '/faq',
    },
    {
        title: 'Customer *support*',
        text: 'A dedicated support team for setup help and any question about the tool.',
        image: support,
        imageAlt: 'Cluster of glossy black 3D spheres',
        to: '/faq',
    },
    {
        title: 'Regular *updates*',
        text: 'Frequent releases to keep pace with changes on NFT marketplaces.',
        image: updates,
        imageAlt: 'Glossy black 3D spiral rings',
        to: '/mintToken',
    },
];

// Result cards from the original design. They are illustrative artwork, not
// real or verified trading results.
export const resultCards: ResultCard[] = [
    { image: ikehaya1, alt: 'Example MetaSniper results card for the IKEHAYA PASS collection' },
    { image: ikehaya2, alt: 'Example MetaSniper results card for a second IKEHAYA PASS session' },
    { image: honk, alt: 'Example MetaSniper results card for the HONK! collection' },
    { image: luckypunx, alt: 'Example MetaSniper results card for the LUCKYPUNXOFFICIAL collection' },
];
