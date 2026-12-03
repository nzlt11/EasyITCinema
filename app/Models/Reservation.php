<?php

declare(strict_types=1);

class Reservation
{
    private int $idRes;
    private int $nbPlaRes;
    private string $datRes;   // format Y-m-d
    private float $priRes;
    private int $idUti;   // clé étrangère vers Utilisateur
    private int $idSea;   // clé étrangère vers Seance

    public function __construct(
        int $idRes = 0,
        int $nbPlaRes = 0,
        string $datRes = '',
        float $priRes = 0.0,
        int $idUti = 0,
        int $idSea = 0
    ) {
        $this->idRes = $idRes;
        $this->nbPlaRes = $nbPlaRes;
        $this->datRes = $datRes;
        $this->priRes = $priRes;
        $this->idUti = $idUti;
        $this->idSea = $idSea;
    }

    public function getIdRes(): int
    {
        return $this->idRes;
    }

    public function setIdRes(int $idRes): self
    {
        $this->idRes = $idRes;
        return $this;
    }

    public function getNbPlaRes(): int
    {
        return $this->nbPlaRes;
    }

    public function setNbPlaRes(int $nbPlaRes): self
    {
        $this->nbPlaRes = $nbPlaRes;
        return $this;
    }

    public function getDatRes(): string
    {
        return $this->datRes;
    }

    public function setDatRes(string $datRes): self
    {
        $this->datRes = $datRes;
        return $this;
    }

    public function getPriRes(): float
    {
        return $this->priRes;
    }

    public function setPriRes(float $priRes): self
    {
        $this->priRes = $priRes;
        return $this;
    }

    public function getIdUti(): int
    {
        return $this->idUti;
    }

    public function setIdUti(int $idUti): self
    {
        $this->idUti = $idUti;
        return $this;
    }

    public function getIdSea(): int
    {
        return $this->idSea;
    }

    public function setIdSea(int $idSea): self
    {
        $this->idSea = $idSea;
        return $this;
    }
}
