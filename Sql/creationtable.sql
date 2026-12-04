-- ============================================================
-- EasIT_BDD_V3_creation.sql : CinéForAll, 17 tables (V3 : + TypeCinema, TypePlace)
-- Compatible MySQL 8 / MariaDB 10.11
-- ============================================================
CREATE DATABASE IF NOT EXISTS P2027_2SIO_Projet_CineForAll CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE P2027_2SIO_Projet_CineForAll;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Occuper, Joue, Realise, Concerne, Reservation, Utilisateur, Seance, Place, TypePlace, Salle, Cinema, TypeCinema, Tarif, Realisateur, Acteur, Genre, Film;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE Film (
  idFil INT AUTO_INCREMENT PRIMARY KEY,
  titFil VARCHAR(100) NOT NULL,
  synFil TEXT,
  dsrFil DATE,
  durFil SMALLINT NOT NULL CHECK (durFil > 0),
  claFil VARCHAR(20) NOT NULL DEFAULT 'Tous publics',
  teaFil VARCHAR(255),
  affFil VARCHAR(255)
);
CREATE TABLE Genre (
  idGen INT AUTO_INCREMENT PRIMARY KEY,
  nomGen VARCHAR(20) NOT NULL UNIQUE,
  desGen VARCHAR(128)
);
CREATE TABLE Acteur (
  idAct INT AUTO_INCREMENT PRIMARY KEY,
  nomAct VARCHAR(40) NOT NULL,
  preAct VARCHAR(40) NOT NULL,
  sexAct CHAR(1) NOT NULL CHECK (sexAct IN ('M','F')),
  dnaAct DATE,
  lnaAct VARCHAR(80),
  bioAct TEXT,
  phoAct VARCHAR(255)
);
CREATE TABLE Realisateur (
  idRea INT AUTO_INCREMENT PRIMARY KEY,
  nomRea VARCHAR(30) NOT NULL,
  preRea VARCHAR(30) NOT NULL,
  sexRea CHAR(1) NOT NULL CHECK (sexRea IN ('M','F')),
  dnaRea DATE,
  lnaRea VARCHAR(80),
  bioRea TEXT,
  phoRea VARCHAR(255)
);
CREATE TABLE TypeCinema (
  idTci INT AUTO_INCREMENT PRIMARY KEY,
  libTci VARCHAR(30) NOT NULL UNIQUE,
  desTci VARCHAR(128)
);
CREATE TABLE Cinema (
  idCin INT AUTO_INCREMENT PRIMARY KEY,
  nomCin VARCHAR(60) NOT NULL,
  adrCin VARCHAR(100) NOT NULL,
  cpoCin CHAR(5) NOT NULL,
  vilCin VARCHAR(50) NOT NULL,
  telCin CHAR(10),
  emaCin VARCHAR(64),
  latCin DECIMAL(9,6) NOT NULL,
  lonCin DECIMAL(9,6) NOT NULL,
  phoCin VARCHAR(255),
  accCin VARCHAR(100),
  pmrCin BOOLEAN NOT NULL DEFAULT TRUE,
  idTci INT NOT NULL,
  FOREIGN KEY (idTci) REFERENCES TypeCinema(idTci)
);
CREATE TABLE Salle (
  idSal INT AUTO_INCREMENT PRIMARY KEY,
  nomSal VARCHAR(64) NOT NULL,
  capSal INT NOT NULL CHECK (capSal > 0),
  idCin INT NOT NULL,
  FOREIGN KEY (idCin) REFERENCES Cinema(idCin)
);
CREATE TABLE TypePlace (
  idTpl INT AUTO_INCREMENT PRIMARY KEY,
  libTpl VARCHAR(30) NOT NULL UNIQUE,
  desTpl VARCHAR(128)
);
CREATE TABLE Place (
  idPla INT AUTO_INCREMENT PRIMARY KEY,
  rngPla CHAR(1) NOT NULL,
  numPla TINYINT NOT NULL,
  idSal INT NOT NULL,
  idTpl INT NOT NULL,
  UNIQUE (idSal, rngPla, numPla),
  FOREIGN KEY (idSal) REFERENCES Salle(idSal),
  FOREIGN KEY (idTpl) REFERENCES TypePlace(idTpl)
);
CREATE TABLE Seance (
  idSea INT AUTO_INCREMENT PRIMARY KEY,
  datSea DATETIME NOT NULL,
  lanSea VARCHAR(10) CHECK (lanSea IN ('VF','VOSTFR')),
  idFil INT NOT NULL,
  idSal INT NOT NULL,
  FOREIGN KEY (idFil) REFERENCES Film(idFil),
  FOREIGN KEY (idSal) REFERENCES Salle(idSal)
);
CREATE TABLE Tarif (
  idTar INT AUTO_INCREMENT PRIMARY KEY,
  libTar VARCHAR(30) NOT NULL,
  priTar DECIMAL(5,2) NOT NULL CHECK (priTar >= 0)
);
CREATE TABLE Utilisateur (
  idUti INT AUTO_INCREMENT PRIMARY KEY,
  nomUti VARCHAR(50) NOT NULL,
  preUti VARCHAR(50) NOT NULL,
  emaUti VARCHAR(100) NOT NULL UNIQUE,
  telUti CHAR(10),
  mdpUti VARCHAR(255) NOT NULL,
  staUti BOOLEAN NOT NULL DEFAULT TRUE,
  dinUti DATETIME NOT NULL,
  notUti BOOLEAN NOT NULL DEFAULT FALSE,
  idTar INT,
  idCin INT,
  FOREIGN KEY (idTar) REFERENCES Tarif(idTar),
  FOREIGN KEY (idCin) REFERENCES Cinema(idCin)
);
CREATE TABLE Reservation (
  idRes INT AUTO_INCREMENT PRIMARY KEY,
  codRes VARCHAR(12) NOT NULL UNIQUE,
  datRes DATETIME NOT NULL,
  expRes DATETIME,
  staRes VARCHAR(10) NOT NULL CHECK (staRes IN ('EN_ATTENTE','CONFIRMEE','ANNULEE')),
  nbpRes TINYINT NOT NULL,
  priRes DECIMAL(6,2) NOT NULL,
  sesRes VARCHAR(64),
  idUti INT,
  idSea INT NOT NULL,
  CHECK (staRes <> 'CONFIRMEE' OR idUti IS NOT NULL),
  FOREIGN KEY (idUti) REFERENCES Utilisateur(idUti),
  FOREIGN KEY (idSea) REFERENCES Seance(idSea)
);
CREATE TABLE Occuper (
  idRes INT NOT NULL,
  idPla INT NOT NULL,
  idSea INT NOT NULL,
  idTar INT NOT NULL,
  PRIMARY KEY (idRes, idPla),
  UNIQUE (idSea, idPla),
  FOREIGN KEY (idRes) REFERENCES Reservation(idRes),
  FOREIGN KEY (idPla) REFERENCES Place(idPla),
  FOREIGN KEY (idSea) REFERENCES Seance(idSea),
  FOREIGN KEY (idTar) REFERENCES Tarif(idTar)
);
CREATE TABLE Joue (
  idAct INT NOT NULL, idFil INT NOT NULL, rolJou VARCHAR(60),
  PRIMARY KEY (idAct, idFil),
  FOREIGN KEY (idAct) REFERENCES Acteur(idAct),
  FOREIGN KEY (idFil) REFERENCES Film(idFil)
);
CREATE TABLE Realise (
  idRea INT NOT NULL, idFil INT NOT NULL,
  PRIMARY KEY (idRea, idFil),
  FOREIGN KEY (idRea) REFERENCES Realisateur(idRea),
  FOREIGN KEY (idFil) REFERENCES Film(idFil)
);
CREATE TABLE Concerne (
  idFil INT NOT NULL, idGen INT NOT NULL,
  PRIMARY KEY (idFil, idGen),
  FOREIGN KEY (idFil) REFERENCES Film(idFil),
  FOREIGN KEY (idGen) REFERENCES Genre(idGen)
);
