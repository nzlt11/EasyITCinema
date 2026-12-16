-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:3306
-- Généré le : mar. 08 déc. 2026 à 10:19
-- Version du serveur : 8.0.46-0ubuntu0.24.04.4
-- Version de PHP : 8.3.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `Projet_php`
--

-- --------------------------------------------------------

--
-- Structure de la table `Acteur`
--

CREATE TABLE `Acteur` (
  `idAct` int NOT NULL,
  `nomAct` varchar(100) NOT NULL,
  `preAct` varchar(100) NOT NULL,
  `sexAct` varchar(20) DEFAULT NULL,
  `dnaAct` date DEFAULT NULL,
  `lnaAct` varchar(150) DEFAULT NULL,
  `bioAct` text,
  `phoAct` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;



-- --------------------------------------------------------

--
-- Structure de la table `Cinema`
--

CREATE TABLE `Cinema` (
  `idCin` int NOT NULL,
  `nomCin` varchar(100) NOT NULL,
  `adrCin` varchar(255) NOT NULL,
  `cpoCin` varchar(10) NOT NULL,
  `vilCin` varchar(100) NOT NULL,
  `telCin` varchar(20) DEFAULT NULL,
  `emaCin` varchar(150) DEFAULT NULL,
  `latCin` decimal(10,7) DEFAULT NULL,
  `lonCin` decimal(10,7) DEFAULT NULL,
  `phoCin` varchar(255) DEFAULT NULL,
  `accCin` tinyint(1) DEFAULT '0',
  `pmrCin` tinyint(1) DEFAULT '0',
  `idTci` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Concerne`
--

CREATE TABLE `Concerne` (
  `idGen` int NOT NULL,
  `idFil` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Film`
--

CREATE TABLE `Film` (
  `idFil` int NOT NULL,
  `titFil` varchar(100) NOT NULL,
  `synFil` text,
  `dsrFil` date DEFAULT NULL,
  `durFil` smallint NOT NULL,
  `claFil` varchar(20) NOT NULL DEFAULT 'Tous publics',
  `teaFil` varchar(255) DEFAULT NULL,
  `affFil` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Genre`
--

CREATE TABLE `Genre` (
  `idGen` int NOT NULL,
  `nomGen` varchar(100) NOT NULL,
  `desGen` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Joue`
--

CREATE TABLE `Joue` (
  `idFil` int NOT NULL,
  `idAct` int NOT NULL,
  `rolJou` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Occuper`
--

CREATE TABLE `Occuper` (
  `idRes` int NOT NULL,
  `idPla` int NOT NULL,
  `idSea` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Place`
--

CREATE TABLE `Place` (
  `idPla` int NOT NULL,
  `rngPla` varchar(10) NOT NULL,
  `numPla` smallint NOT NULL,
  `idSal` int NOT NULL,
  `idTpl` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Realisateur`
--

CREATE TABLE `Realisateur` (
  `idRea` int NOT NULL,
  `nomRea` varchar(100) NOT NULL,
  `preRea` varchar(100) NOT NULL,
  `sexRea` varchar(20) DEFAULT NULL,
  `dnaRea` date DEFAULT NULL,
  `lnaRea` varchar(150) DEFAULT NULL,
  `bioRea` text,
  `phoRea` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Realise`
--

CREATE TABLE `Realise` (
  `idRea` int NOT NULL,
  `idFil` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Reservation`
--

CREATE TABLE `Reservation` (
  `idRes` int NOT NULL,
  `codRes` varchar(100) NOT NULL,
  `datRes` datetime NOT NULL,
  `expRes` datetime DEFAULT NULL,
  `staRes` varchar(30) NOT NULL,
  `nbpRes` smallint NOT NULL,
  `priRes` decimal(8,2) NOT NULL,
  `sesRes` varchar(100) DEFAULT NULL,
  `idSea` int NOT NULL,
  `idUti` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Salle`
--

CREATE TABLE `Salle` (
  `idSal` int NOT NULL,
  `nomSal` varchar(100) NOT NULL,
  `capSal` smallint NOT NULL,
  `idCin` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Seance`
--

CREATE TABLE `Seance` (
  `idSea` int NOT NULL,
  `datSea` date NOT NULL,
  `lanSea` time NOT NULL,
  `idFil` int NOT NULL,
  `idSal` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Tarif`
--

CREATE TABLE `Tarif` (
  `idTar` int NOT NULL,
  `libTar` varchar(100) NOT NULL,
  `priTar` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `TypeCinema`
--

CREATE TABLE `TypeCinema` (
  `idTci` int NOT NULL,
  `libTci` varchar(100) NOT NULL,
  `desTci` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `TypePlace`
--

CREATE TABLE `TypePlace` (
  `idTpl` int NOT NULL,
  `libTpl` varchar(100) NOT NULL,
  `desTpl` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Structure de la table `Utilisateur`
--

CREATE TABLE `Utilisateur` (
  `idUti` int NOT NULL,
  `nomUti` varchar(100) NOT NULL,
  `preUti` varchar(100) NOT NULL,
  `emaUti` varchar(150) NOT NULL,
  `telUti` varchar(20) DEFAULT NULL,
  `mdpUti` varchar(255) NOT NULL,
  `staUti` varchar(30) DEFAULT NULL,
  `dinUti` datetime DEFAULT NULL,
  `notUti` text,
  `idTar` int DEFAULT NULL,
  `idCin` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


--
-- Index pour les tables déchargées
--

--
-- Index pour la table `Acteur`
--
ALTER TABLE `Acteur`
  ADD PRIMARY KEY (`idAct`);

--
-- Index pour la table `Cinema`
--
ALTER TABLE `Cinema`
  ADD PRIMARY KEY (`idCin`),
  ADD KEY `idTci` (`idTci`);

--
-- Index pour la table `Concerne`
--
ALTER TABLE `Concerne`
  ADD PRIMARY KEY (`idGen`,`idFil`),
  ADD KEY `idFil` (`idFil`);

--
-- Index pour la table `Film`
--
ALTER TABLE `Film`
  ADD PRIMARY KEY (`idFil`);

--
-- Index pour la table `Genre`
--
ALTER TABLE `Genre`
  ADD PRIMARY KEY (`idGen`);

--
-- Index pour la table `Joue`
--
ALTER TABLE `Joue`
  ADD PRIMARY KEY (`idFil`,`idAct`),
  ADD KEY `idAct` (`idAct`);

--
-- Index pour la table `Occuper`
--
ALTER TABLE `Occuper`
  ADD PRIMARY KEY (`idRes`,`idPla`),
  ADD KEY `idPla` (`idPla`);

--
-- Index pour la table `Place`
--
ALTER TABLE `Place`
  ADD PRIMARY KEY (`idPla`),
  ADD KEY `idSal` (`idSal`),
  ADD KEY `idTpl` (`idTpl`);

--
-- Index pour la table `Realisateur`
--
ALTER TABLE `Realisateur`
  ADD PRIMARY KEY (`idRea`);

--
-- Index pour la table `Realise`
--
ALTER TABLE `Realise`
  ADD PRIMARY KEY (`idRea`,`idFil`),
  ADD KEY `idFil` (`idFil`);

--
-- Index pour la table `Reservation`
--
ALTER TABLE `Reservation`
  ADD PRIMARY KEY (`idRes`),
  ADD UNIQUE KEY `codRes` (`codRes`),
  ADD KEY `idSea` (`idSea`),
  ADD KEY `idUti` (`idUti`);

--
-- Index pour la table `Salle`
--
ALTER TABLE `Salle`
  ADD PRIMARY KEY (`idSal`),
  ADD KEY `idCin` (`idCin`);

--
-- Index pour la table `Seance`
--
ALTER TABLE `Seance`
  ADD PRIMARY KEY (`idSea`),
  ADD KEY `idFil` (`idFil`),
  ADD KEY `idSal` (`idSal`);

--
-- Index pour la table `Tarif`
--
ALTER TABLE `Tarif`
  ADD PRIMARY KEY (`idTar`);

--
-- Index pour la table `TypeCinema`
--
ALTER TABLE `TypeCinema`
  ADD PRIMARY KEY (`idTci`);

--
-- Index pour la table `TypePlace`
--
ALTER TABLE `TypePlace`
  ADD PRIMARY KEY (`idTpl`);

--
-- Index pour la table `Utilisateur`
--
ALTER TABLE `Utilisateur`
  ADD PRIMARY KEY (`idUti`),
  ADD UNIQUE KEY `emaUti` (`emaUti`),
  ADD KEY `idTar` (`idTar`),
  ADD KEY `idCin` (`idCin`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `Acteur`
--
ALTER TABLE `Acteur`
  MODIFY `idAct` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Cinema`
--
ALTER TABLE `Cinema`
  MODIFY `idCin` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Film`
--
ALTER TABLE `Film`
  MODIFY `idFil` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Genre`
--
ALTER TABLE `Genre`
  MODIFY `idGen` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Place`
--
ALTER TABLE `Place`
  MODIFY `idPla` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Realisateur`
--
ALTER TABLE `Realisateur`
  MODIFY `idRea` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Reservation`
--
ALTER TABLE `Reservation`
  MODIFY `idRes` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Salle`
--
ALTER TABLE `Salle`
  MODIFY `idSal` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Seance`
--
ALTER TABLE `Seance`
  MODIFY `idSea` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Tarif`
--
ALTER TABLE `Tarif`
  MODIFY `idTar` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `TypeCinema`
--
ALTER TABLE `TypeCinema`
  MODIFY `idTci` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `TypePlace`
--
ALTER TABLE `TypePlace`
  MODIFY `idTpl` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `Utilisateur`
--
ALTER TABLE `Utilisateur`
  MODIFY `idUti` int NOT NULL AUTO_INCREMENT;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `Cinema`
--
ALTER TABLE `Cinema`
  ADD CONSTRAINT `Cinema_ibfk_1` FOREIGN KEY (`idTci`) REFERENCES `TypeCinema` (`idTci`);

--
-- Contraintes pour la table `Concerne`
--
ALTER TABLE `Concerne`
  ADD CONSTRAINT `Concerne_ibfk_1` FOREIGN KEY (`idGen`) REFERENCES `Genre` (`idGen`),
  ADD CONSTRAINT `Concerne_ibfk_2` FOREIGN KEY (`idFil`) REFERENCES `Film` (`idFil`);

--
-- Contraintes pour la table `Joue`
--
ALTER TABLE `Joue`
  ADD CONSTRAINT `Joue_ibfk_1` FOREIGN KEY (`idFil`) REFERENCES `Film` (`idFil`),
  ADD CONSTRAINT `Joue_ibfk_2` FOREIGN KEY (`idAct`) REFERENCES `Acteur` (`idAct`);

--
-- Contraintes pour la table `Occuper`
--
ALTER TABLE `Occuper`
  ADD CONSTRAINT `Occuper_ibfk_1` FOREIGN KEY (`idRes`) REFERENCES `Reservation` (`idRes`),
  ADD CONSTRAINT `Occuper_ibfk_2` FOREIGN KEY (`idPla`) REFERENCES `Place` (`idPla`);

--
-- Contraintes pour la table `Place`
--
ALTER TABLE `Place`
  ADD CONSTRAINT `Place_ibfk_1` FOREIGN KEY (`idSal`) REFERENCES `Salle` (`idSal`),
  ADD CONSTRAINT `Place_ibfk_2` FOREIGN KEY (`idTpl`) REFERENCES `TypePlace` (`idTpl`);

--
-- Contraintes pour la table `Realise`
--
ALTER TABLE `Realise`
  ADD CONSTRAINT `Realise_ibfk_1` FOREIGN KEY (`idRea`) REFERENCES `Realisateur` (`idRea`),
  ADD CONSTRAINT `Realise_ibfk_2` FOREIGN KEY (`idFil`) REFERENCES `Film` (`idFil`);

--
-- Contraintes pour la table `Reservation`
--
ALTER TABLE `Reservation`
  ADD CONSTRAINT `Reservation_ibfk_1` FOREIGN KEY (`idSea`) REFERENCES `Seance` (`idSea`),
  ADD CONSTRAINT `Reservation_ibfk_2` FOREIGN KEY (`idUti`) REFERENCES `Utilisateur` (`idUti`);

--
-- Contraintes pour la table `Salle`
--
ALTER TABLE `Salle`
  ADD CONSTRAINT `Salle_ibfk_1` FOREIGN KEY (`idCin`) REFERENCES `Cinema` (`idCin`);

--
-- Contraintes pour la table `Seance`
--
ALTER TABLE `Seance`
  ADD CONSTRAINT `Seance_ibfk_1` FOREIGN KEY (`idFil`) REFERENCES `Film` (`idFil`),
  ADD CONSTRAINT `Seance_ibfk_2` FOREIGN KEY (`idSal`) REFERENCES `Salle` (`idSal`);

--
-- Contraintes pour la table `Utilisateur`
--
ALTER TABLE `Utilisateur`
  ADD CONSTRAINT `Utilisateur_ibfk_1` FOREIGN KEY (`idTar`) REFERENCES `Tarif` (`idTar`),
  ADD CONSTRAINT `Utilisateur_ibfk_2` FOREIGN KEY (`idCin`) REFERENCES `Cinema` (`idCin`);

  CREATE TABLE Avis (
    idAvi INT AUTO_INCREMENT PRIMARY KEY,
    notAvi TINYINT NOT NULL,
    comAvi TEXT,
    datAvi DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    idUti INT NOT NULL,
    idFil INT NOT NULL,
    FOREIGN KEY (idUti) REFERENCES Utilisateur(idUti),
    FOREIGN KEY (idFil) REFERENCES Film(idFil)
);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
