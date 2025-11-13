// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title AudioBookStreaming
 * @dev Pay-per-listen model with automatic royalties
 * User pays TOKENS every time they listen
 * Owner gets royalty on each listen!
 */
contract AudioBookStreaming is ERC721, Ownable {
    uint256 private _nextTokenId;
    
    // Audiobook details
    struct AudioBook {
        string title;
        string author;
        string ipfsHash;           // Audio file location
        uint256 pricePerListen;    // Cost to listen ONCE (in tokens)
        uint256 royaltyPercentage; // % going to owner
        uint256 totalListens;      // Track how many times played
        uint256 totalEarnings;     // Total revenue generated
        address creator;           // Original creator address
        bool isActive;             // Can be paused by owner
    }
    
    // Storage
    mapping(uint256 => AudioBook) public audioBooks;
    mapping(uint256 => address) public audioBookCreators;
    
    // Track user listening history
    mapping(address => mapping(uint256 => uint256)) public userListenCount; // user -> tokenId -> count
    mapping(address => uint256) public userTotalSpent; // user -> total spent
    
    // Platform earnings
    uint256 public platformEarnings;
    
    // Events
    event AudioBookMinted(uint256 indexed tokenId, address indexed creator, string title, uint256 pricePerListen);
    event AudioBookListened(uint256 indexed tokenId, address indexed listener, uint256 price, uint256 royalty);
    event RoyaltyPaid(uint256 indexed tokenId, address indexed creator, uint256 amount);
    event PlatformFeePaid(uint256 amount);
    
    constructor() ERC721("AudioBookStreaming", "ABS") Ownable(msg.sender) {
        _nextTokenId = 1;
    }
    
    /**
     * @dev Mint new audiobook NFT
     * @param creator Address of the creator
     * @param title Audiobook title
     * @param author Author name
     * @param ipfsHash IPFS hash of audio file
     * @param pricePerListen Cost in wei to listen once
     * @param royaltyPercentage Percentage (0-100) creator gets per listen
     */
    function mintAudioBook(
        address creator,
        string memory title,
        string memory author,
        string memory ipfsHash,
        uint256 pricePerListen,
        uint256 royaltyPercentage
    ) public returns (uint256) {
        require(royaltyPercentage <= 100, "Royalty cannot exceed 100%");
        require(pricePerListen > 0, "Price must be greater than 0");
        
        uint256 tokenId = _nextTokenId++;
        _safeMint(creator, tokenId);
        
        audioBooks[tokenId] = AudioBook({
            title: title,
            author: author,
            ipfsHash: ipfsHash,
            pricePerListen: pricePerListen,
            royaltyPercentage: royaltyPercentage,
            totalListens: 0,
            totalEarnings: 0,
            creator: creator,
            isActive: true
        });
        
        audioBookCreators[tokenId] = creator;
        
        emit AudioBookMinted(tokenId, creator, title, pricePerListen);
        
        return tokenId;
    }
    
    /**
     * @dev Pay to listen to audiobook
     * @param tokenId The audiobook token ID
     * User sends payment → Creator gets royalty → Platform gets fee
     */
    function listenToAudioBook(uint256 tokenId) public payable {
        require(_ownerOf(tokenId) != address(0), "Audiobook does not exist");
        require(audioBooks[tokenId].isActive, "Audiobook is not active");
        require(msg.value >= audioBooks[tokenId].pricePerListen, "Insufficient payment");
        
        AudioBook storage book = audioBooks[tokenId];
        address creator = book.creator;
        
        // Calculate payments
        uint256 totalPrice = book.pricePerListen;
        uint256 royaltyAmount = (totalPrice * book.royaltyPercentage) / 100;
        uint256 platformFee = totalPrice - royaltyAmount;
        
        // Update statistics
        book.totalListens += 1;
        book.totalEarnings += totalPrice;
        userListenCount[msg.sender][tokenId] += 1;
        userTotalSpent[msg.sender] += totalPrice;
        platformEarnings += platformFee;
        
        // Pay creator (royalty)
        if (royaltyAmount > 0) {
            payable(creator).transfer(royaltyAmount);
            emit RoyaltyPaid(tokenId, creator, royaltyAmount);
        }
        
        // Platform keeps the fee (automatically stays in contract)
        emit PlatformFeePaid(platformFee);
        emit AudioBookListened(tokenId, msg.sender, totalPrice, royaltyAmount);
        
        // Refund excess payment
        if (msg.value > totalPrice) {
            payable(msg.sender).transfer(msg.value - totalPrice);
        }
    }
    
    /**
     * @dev Update price per listen (only creator can do this)
     */
    function updatePricePerListen(uint256 tokenId, uint256 newPrice) public {
        require(audioBookCreators[tokenId] == msg.sender, "Not the creator");
        require(newPrice > 0, "Price must be greater than 0");
        audioBooks[tokenId].pricePerListen = newPrice;
    }
    
    /**
     * @dev Update royalty percentage (only creator)
     */
    function updateRoyalty(uint256 tokenId, uint256 newRoyalty) public {
        require(audioBookCreators[tokenId] == msg.sender, "Not the creator");
        require(newRoyalty <= 100, "Royalty cannot exceed 100%");
        audioBooks[tokenId].royaltyPercentage = newRoyalty;
    }
    
    /**
     * @dev Pause/unpause audiobook (only creator)
     */
    function toggleAudioBookStatus(uint256 tokenId) public {
        require(audioBookCreators[tokenId] == msg.sender, "Not the creator");
        audioBooks[tokenId].isActive = !audioBooks[tokenId].isActive;
    }
    
    /**
     * @dev Get audiobook details
     */
    function getAudioBook(uint256 tokenId) public view returns (
        string memory title,
        string memory author,
        string memory ipfsHash,
        uint256 pricePerListen,
        uint256 royaltyPercentage,
        uint256 totalListens,
        uint256 totalEarnings,
        address creator,
        bool isActive
    ) {
        require(_ownerOf(tokenId) != address(0), "Audiobook does not exist");
        AudioBook memory book = audioBooks[tokenId];
        
        return (
            book.title,
            book.author,
            book.ipfsHash,
            book.pricePerListen,
            book.royaltyPercentage,
            book.totalListens,
            book.totalEarnings,
            book.creator,
            book.isActive
        );
    }
    
    /**
     * @dev Get user's listening stats for an audiobook
     */
    function getUserListenStats(address user, uint256 tokenId) public view returns (
        uint256 listenCount,
        uint256 totalSpent
    ) {
        return (
            userListenCount[user][tokenId],
            userTotalSpent[user]
        );
    }
    
    /**
     * @dev Get audiobook earnings stats
     */
    function getEarningsStats(uint256 tokenId) public view returns (
        uint256 totalListens,
        uint256 totalEarnings,
        uint256 averagePerListen
    ) {
        AudioBook memory book = audioBooks[tokenId];
        uint256 average = book.totalListens > 0 ? book.totalEarnings / book.totalListens : 0;
        
        return (
            book.totalListens,
            book.totalEarnings,
            average
        );
    }
    
    /**
     * @dev Platform owner can withdraw accumulated fees
     */
    function withdrawPlatformFees() public onlyOwner {
        uint256 amount = platformEarnings;
        require(amount > 0, "No fees to withdraw");
        
        platformEarnings = 0;
        payable(owner()).transfer(amount);
    }
    
    /**
     * @dev Emergency withdraw (only owner)
     */
    function emergencyWithdraw() public onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
    
    /**
     * @dev Get contract balance
     */
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
}
