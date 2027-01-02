// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

/// @notice Preuve par saison, réseau de test seulement. Aucun argent ne passe ici.
///         Avant la saison : les réglages votés et l'empreinte de la règle de calcul.
///         Après la saison : l'empreinte des données de pluie et celle du résultat.
///         Rien ne peut être changé ni effacé. L'heure de la blockchain fait foi.
contract SeasonProof {
    struct Settings {
        uint16 threshold; // seuil, en % de la pluie habituelle
        uint16 dues; // cotisation, en millièmes du montant protégé
        uint16 loanRate; // taux d'emprunt, en centièmes de %
        uint16 checkDays; // délai de vérification avant tout versement, en jours
        uint64 maxCover; // total garanti, en centimes
        bytes32 regions; // empreinte de la liste des régions acceptées
    }

    struct Proof {
        uint64 frozenAt;
        uint64 firstDay; // premier jour de la saison
        uint64 lastDay;
        bytes32 rule; // empreinte du programme de calcul
        Settings settings;
        uint64 settledAt;
        bytes32 data; // empreinte de la liste des fichiers de pluie
        bytes32 result; // empreinte du résultat
    }

    address public immutable publisher;
    mapping(bytes32 => Proof) private _proofs;

    error TestNetworkOnly();
    error NotPublisher();
    error AlreadyDone();
    error TooLate();
    error TooEarly();
    error Empty();

    event Frozen(bytes32 indexed season, bytes32 rule, Settings settings);
    event Settled(bytes32 indexed season, bytes32 data, bytes32 result);

    constructor() {
        if (block.chainid != 421614 && block.chainid != 31337) revert TestNetworkOnly();
        publisher = msg.sender;
    }

    /// @notice Fige les réglages votés. Refusé une fois la saison commencée.
    function freeze(bytes32 season, uint64 firstDay, uint64 lastDay, bytes32 rule, Settings calldata s) external {
        if (msg.sender != publisher) revert NotPublisher();
        Proof storage p = _proofs[season];
        if (p.frozenAt != 0) revert AlreadyDone();
        if (block.timestamp >= firstDay || lastDay < firstDay) revert TooLate();
        if (rule == 0 || s.regions == 0) revert Empty();
        (p.frozenAt, p.firstDay, p.lastDay, p.rule, p.settings) = (uint64(block.timestamp), firstDay, lastDay, rule, s);
        emit Frozen(season, rule, s);
    }

    /// @notice Inscrit les données et le résultat, une seule fois, après la saison.
    function settle(bytes32 season, bytes32 data, bytes32 result) external {
        if (msg.sender != publisher) revert NotPublisher();
        Proof storage p = _proofs[season];
        if (p.frozenAt == 0 || block.timestamp <= p.lastDay) revert TooEarly();
        if (p.settledAt != 0) revert AlreadyDone();
        if (data == 0 || result == 0) revert Empty();
        (p.settledAt, p.data, p.result) = (uint64(block.timestamp), data, result);
        emit Settled(season, data, result);
    }

    /// @notice Aucun versement avant cette date : le temps de refaire le calcul. Zéro tant que rien n'est inscrit.
    function payableFrom(bytes32 season) external view returns (uint256) {
        Proof storage p = _proofs[season];
        return p.settledAt == 0 ? 0 : p.settledAt + uint256(p.settings.checkDays) * 1 days;
    }

    function proof(bytes32 season) external view returns (Proof memory) {
        return _proofs[season];
    }
}
