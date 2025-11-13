// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title AudiobookNFT
 * @dev NFT Contract for Audiobook IP Assets on Story Protocol
 * Each audiobook is minted as an NFT before being registered as IP on Story Protocol
 */
contract AudiobookNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;
    
    // Mapping from token ID to audiobook metadata
    mapping(uint256 => AudiobookMetadata) public audiobookMetadata;
    
    // Mapping from creator address to their token IDs
    mapping(address => uint256[]) public creatorTokens;
    
    struct AudiobookMetadata {
        string title;
        string author;
        string narrator;
        string ipfsHash;
        string genre;
        uint256 duration;
        address creator;
        uint256 mintedAt;
        bool isIPRegistered;
    }
    
    event AudiobookMinted(
        uint256 indexed tokenId,
        address indexed creator,
        string title,
        string ipfsHash
    );
    
    event IPRegistered(
        uint256 indexed tokenId,
        address indexed ipId
    );

    constructor() ERC721("Story Protocol Audiobook", "SPAB") Ownable(msg.sender) {
        _tokenIdCounter = 1; // Start from 1
    }

    /**
     * @dev Mint a new audiobook NFT
     * @param to Address to mint the NFT to
     * @param title Title of the audiobook
     * @param author Author name
     * @param narrator Narrator name
     * @param ipfsHash IPFS hash of the audiobook file
     * @param genre Genre of the audiobook
     * @param duration Duration in seconds
     * @param metadataURI URI pointing to the full metadata JSON
     * @return tokenId The ID of the minted token
     */
    function mintAudiobook(
        address to,
        string memory title,
        string memory author,
        string memory narrator,
        string memory ipfsHash,
        string memory genre,
        uint256 duration,
        string memory metadataURI
    ) public returns (uint256) {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, metadataURI);

        // Store metadata
        audiobookMetadata[tokenId] = AudiobookMetadata({
            title: title,
            author: author,
            narrator: narrator,
            ipfsHash: ipfsHash,
            genre: genre,
            duration: duration,
            creator: to,
            mintedAt: block.timestamp,
            isIPRegistered: false
        });

        // Track creator's tokens
        creatorTokens[to].push(tokenId);

        emit AudiobookMinted(tokenId, to, title, ipfsHash);

        return tokenId;
    }

    /**
     * @dev Mark an audiobook as IP registered on Story Protocol
     * @param tokenId The token ID to mark as registered
     * @param ipId The Story Protocol IP ID
     */
    function markIPRegistered(uint256 tokenId, address ipId) public onlyOwner {
        require(tokenId < _tokenIdCounter, "Token does not exist");
        audiobookMetadata[tokenId].isIPRegistered = true;
        emit IPRegistered(tokenId, ipId);
    }

    /**
     * @dev Get metadata for a specific audiobook
     * @param tokenId The token ID to query
     * @return Audiobook metadata
     */
    function getAudiobookMetadata(uint256 tokenId) 
        public 
        view 
        returns (AudiobookMetadata memory) 
    {
        require(tokenId < _tokenIdCounter, "Token does not exist");
        return audiobookMetadata[tokenId];
    }

    /**
     * @dev Get all token IDs owned by a creator
     * @param creator The creator address
     * @return Array of token IDs
     */
    function getCreatorTokens(address creator) 
        public 
        view 
        returns (uint256[] memory) 
    {
        return creatorTokens[creator];
    }

    /**
     * @dev Get the current token counter
     * @return Current token ID counter
     */
    function getCurrentTokenId() public view returns (uint256) {
        return _tokenIdCounter;
    }

    // Override required functions
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
