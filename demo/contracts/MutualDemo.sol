// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.24;

import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {DemoUSD} from "./DemoUSD.sol";

/// @notice Caisse commune de démonstration, réseau de test seulement. Sans emprunt.
///         L'aide part seule dès que la pluie dépasse le seuil : aucun vote ne décide d'un paiement.
///         Chaque année : cotisations, pluie, puis aides. Si la caisse ne suffit pas, chacun reçoit la même part.
///         Un membre qui ne paie pas n'est pas protégé cette année-là. Il revient dès qu'il paie, sans pénalité.
contract MutualDemo is EIP712 {
    enum Step { Dues, Rain, Aid }

    struct Member {
        address wallet;
        uint8 kind; // 0 champ, 1 chantier, 2 camping
        uint32 normal; // pluie habituelle, en centièmes de mm
        uint64 cover; // centimes
        uint64 dues; // centimes, par an
    }

    struct Enrol {
        Member m;
        bytes agreement; // signature du contrat par le membre
        uint8 v; // autorisation de prélever les cotisations
        bytes32 r;
        bytes32 s;
    }

    bytes32 private constant AGREEMENT =
        keccak256("Agreement(uint256 id,address wallet,uint8 kind,uint32 normal,uint64 cover,uint64 dues)");

    DemoUSD public immutable usd;
    address public immutable robot;
    uint16 public immutable firstYear;
    uint16 public immutable lastYear;

    Member[] public members;
    bool public closed;
    uint16 public year;
    Step public step;
    uint256 public cursor; // prochain membre à traiter dans l'étape
    uint256 public demand; // aide demandée cette année
    uint256 public toShare; // ce que la caisse peut verser cette année
    uint256 public totalCover;
    uint256 public totalDues;
    uint256 public totalAid;
    uint256 public yearAid; // aide déjà versée cette année
    mapping(uint256 => uint256) private _hit; // un bit par membre, année en cours
    mapping(uint256 => uint256) private _paid; // un bit par membre, année en cours

    error TestNetworkOnly();
    error NotRobot();
    error WrongStep();
    error Closed();
    error BadSignature(uint256 id);

    event Joined(uint256 indexed id, address indexed wallet, uint8 kind, uint64 cover, uint64 dues);
    event DuesPaid(uint16 indexed year, uint256 indexed id, uint256 amount);
    event DuesMissed(uint16 indexed year, uint256 indexed id, uint256 amount);
    event WeatherHit(uint16 indexed year, uint256 indexed id, uint32 rain, uint32 normal);
    event AidPaid(uint16 indexed year, uint256 indexed id, uint256 amount);
    event YearClosed(uint16 indexed year, uint256 demand, uint256 paid, uint256 pool);

    modifier only(Step s) {
        if (msg.sender != robot) revert NotRobot();
        if (!closed || step != s || year > lastYear) revert WrongStep();
        _;
    }

    constructor(DemoUSD usd_, address robot_, uint16 first, uint16 last) EIP712("Aratea Mutual Demo", "1") {
        if (block.chainid != 421614 && block.chainid != 31337) revert TestNetworkOnly();
        usd = usd_;
        robot = robot_;
        firstYear = year = first;
        lastYear = last;
    }

    function join(Enrol[] calldata list) external {
        if (msg.sender != robot) revert NotRobot();
        if (closed) revert Closed();
        for (uint256 i; i < list.length; ++i) {
            Member calldata m = list[i].m;
            uint256 id = members.length;
            bytes32 h = _hashTypedDataV4(keccak256(abi.encode(AGREEMENT, id, m.wallet, m.kind, m.normal, m.cover, m.dues)));
            if (m.wallet == address(0) || ECDSA.recover(h, list[i].agreement) != m.wallet) revert BadSignature(id);
            uint256 seasons = uint256(lastYear - firstYear) + 1;
            usd.permit(m.wallet, address(this), m.dues * seasons, type(uint256).max, list[i].v, list[i].r, list[i].s);
            members.push(m);
            totalCover += m.cover;
            emit Joined(id, m.wallet, m.kind, m.cover, m.dues);
        }
    }

    /// @notice Ferme les entrées. Après cela, plus personne n'entre et aucun chiffre ne change.
    function close() external {
        if (msg.sender != robot) revert NotRobot();
        closed = true;
    }

    function collectDues(uint256 n) external only(Step.Dues) {
        (uint256 from, uint256 to) = _range(n);
        uint256 sum;
        for (uint256 i = from; i < to; ++i) {
            Member storage m = members[i];
            if (i % 256 == 0) _paid[i / 256] = 0;
            if (usd.allowance(m.wallet, address(this)) < m.dues || usd.balanceOf(m.wallet) < m.dues) {
                emit DuesMissed(year, i, m.dues);
                continue;
            }
            _paid[i / 256] |= 1 << (i % 256);
            usd.transferFrom(m.wallet, address(this), m.dues);
            sum += m.dues;
            emit DuesPaid(year, i, m.dues);
        }
        totalDues += sum;
        _advance(to, Step.Rain);
    }

    /// @notice Pluie de la saison de chaque membre, dans l'ordre. Le contrat décide seul qui est touché,
    ///         et seuls ceux qui ont payé cette année sont protégés.
    function postRain(uint32[] calldata rain) external only(Step.Rain) {
        (uint256 from, uint256 to) = _range(rain.length);
        uint256 sum;
        for (uint256 i = from; i < to; ++i) {
            Member storage m = members[i];
            uint32 mm = rain[i - from];
            bool hit = m.kind == 0 ? uint256(mm) * 10 <= uint256(m.normal) * 7 : uint256(mm) * 10 >= uint256(m.normal) * 13;
            uint256 bit = 1 << (i % 256);
            if (i % 256 == 0) _hit[i / 256] = 0;
            if (hit && _paid[i / 256] & bit != 0) {
                _hit[i / 256] |= bit;
                sum += m.cover;
                emit WeatherHit(year, i, mm, m.normal);
            }
        }
        demand += sum;
        _advance(to, Step.Aid);
        if (to == members.length) {
            uint256 pool = usd.balanceOf(address(this));
            toShare = pool < demand ? pool : demand;
        }
    }

    function payAid(uint256 n) external only(Step.Aid) {
        (uint256 from, uint256 to) = _range(n);
        uint256 sum;
        for (uint256 i = from; i < to; ++i) {
            if (_hit[i / 256] & (1 << (i % 256)) == 0) continue;
            Member storage m = members[i];
            uint256 aid = m.cover * toShare / demand;
            usd.transfer(m.wallet, aid);
            sum += aid;
            emit AidPaid(year, i, aid);
        }
        totalAid += sum;
        yearAid += sum;
        _advance(to, Step.Dues);
        if (to == members.length) {
            emit YearClosed(year, demand, yearAid, usd.balanceOf(address(this)));
            demand = toShare = yearAid = 0;
            ++year;
        }
    }

    function memberCount() external view returns (uint256) {
        return members.length;
    }

    function _range(uint256 n) private view returns (uint256 from, uint256 to) {
        from = cursor;
        to = from + n;
        if (to > members.length) to = members.length;
    }

    function _advance(uint256 to, Step next) private {
        if (to == members.length) {
            cursor = 0;
            step = next;
        } else {
            cursor = to;
        }
    }
}
