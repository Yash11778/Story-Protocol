// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

// Story Protocol Interface Definitions
// These interfaces match Story Protocol's Odyssey testnet contracts

interface IIPAssetRegistry {
    function register(
        uint256 chainId,
        address tokenContract,
        uint256 tokenId,
        address resolver,
        bool createAccount,
        bytes calldata metadata
    ) external returns (address ipId);
}

interface ILicensingModule {
    function attachLicenseTerms(
        address ipId,
        address licenseTemplate,
        uint256 licenseTermsId
    ) external;

    function hasIpAttachedLicenseTerms(
        address ipId,
        address licenseTemplate,
        uint256 licenseTermsId
    ) external view returns (bool);
}

/**
 * @title StoryProtocolHelper
 * @dev Helper contract to interact with Story Protocol for IP registration and licensing
 */
contract StoryProtocolHelper {
    // Story Protocol core contract addresses (Odyssey Testnet)
    IIPAssetRegistry public immutable IP_ASSET_REGISTRY;
    ILicensingModule public immutable LICENSING_MODULE;
    
    // PIL License Template addresses
    address public constant PIL_TEMPLATE = 0x260B6CB6284c89dbE660c0004233f7bB99B5edE7;
    
    event IPRegistered(
        address indexed ipId,
        uint256 indexed tokenId,
        address indexed nftContract,
        string name
    );
    
    event LicenseAttached(
        address indexed ipId,
        uint256 licenseTermsId,
        string licenseType
    );
    
    event RoyaltyPaid(
        address indexed ipId,
        address indexed recipient,
        uint256 amount
    );

    constructor(address _ipAssetRegistry, address _licensingModule) {
        IP_ASSET_REGISTRY = IIPAssetRegistry(_ipAssetRegistry);
        LICENSING_MODULE = ILicensingModule(_licensingModule);
    }

    /**
     * @dev Register an NFT as an IP Asset on Story Protocol
     * @param nftContract Address of the NFT contract
     * @param tokenId Token ID of the NFT
     * @param ipName Name of the IP
     * @param contentHash IPFS hash of the content
     * @param externalURL External URL for the IP
     * @return ipId The registered IP Asset ID
     */
    function registerIP(
        address nftContract,
        uint256 tokenId,
        string calldata ipName,
        bytes32 contentHash,
        string calldata externalURL
    ) external returns (address ipId) {
        // Verify caller owns the NFT
        require(
            IERC721(nftContract).ownerOf(tokenId) == msg.sender,
            "Caller must own the NFT"
        );

        // Register the IP Asset
        ipId = IP_ASSET_REGISTRY.register(
            block.chainid,
            nftContract,
            tokenId,
            address(0), // No resolver
            true, // Create IP Account
            abi.encode(
                ipName,
                contentHash,
                externalURL
            )
        );

        emit IPRegistered(ipId, tokenId, nftContract, ipName);
        
        return ipId;
    }

    /**
     * @dev Attach PIL license terms to an IP Asset
     * @param ipId The IP Asset ID
     * @param licenseTermsId The license terms ID from PIL template
     * @param licenseType Human-readable license type
     */
    function attachLicense(
        address ipId,
        uint256 licenseTermsId,
        string calldata licenseType
    ) external {
        // Attach license terms
        LICENSING_MODULE.attachLicenseTerms(
            ipId,
            PIL_TEMPLATE,
            licenseTermsId
        );

        emit LicenseAttached(ipId, licenseTermsId, licenseType);
    }

    /**
     * @dev Register IP and attach license in one transaction
     * @param nftContract Address of the NFT contract
     * @param tokenId Token ID of the NFT
     * @param ipName Name of the IP
     * @param contentHash IPFS hash of the content
     * @param externalURL External URL for the IP
     * @param licenseTermsId The license terms ID
     * @param licenseType License type description
     * @return ipId The registered IP Asset ID
     */
    function registerIPAndAttachLicense(
        address nftContract,
        uint256 tokenId,
        string calldata ipName,
        bytes32 contentHash,
        string calldata externalURL,
        uint256 licenseTermsId,
        string calldata licenseType
    ) external returns (address ipId) {
        // Register IP
        ipId = this.registerIP(
            nftContract,
            tokenId,
            ipName,
            contentHash,
            externalURL
        );

        // Attach license
        LICENSING_MODULE.attachLicenseTerms(
            ipId,
            PIL_TEMPLATE,
            licenseTermsId
        );

        emit LicenseAttached(ipId, licenseTermsId, licenseType);
        
        return ipId;
    }

    /**
     * @dev Get PIL License Terms ID based on license configuration
     * @param commercialUse Whether commercial use is allowed
     * @param derivativesAllowed Whether derivatives are allowed
     * @return License terms ID
     */
    function getLicenseTermsId(
        bool commercialUse,
        bool derivativesAllowed
    ) public pure returns (uint256) {
        if (commercialUse && derivativesAllowed) {
            return 1; // Commercial Remix
        } else if (commercialUse && !derivativesAllowed) {
            return 2; // Commercial Use
        } else if (!commercialUse && derivativesAllowed) {
            return 3; // Non-Commercial Remix
        } else {
            return 4; // Non-Commercial Social Remixing
        }
    }

    /**
     * @dev Check if an IP has a specific license attached
     * @param ipId The IP Asset ID
     * @param licenseTermsId The license terms ID to check
     * @return bool True if license is attached
     */
    function hasLicense(
        address ipId,
        uint256 licenseTermsId
    ) external view returns (bool) {
        return LICENSING_MODULE.hasIpAttachedLicenseTerms(
            ipId,
            PIL_TEMPLATE,
            licenseTermsId
        );
    }
}
