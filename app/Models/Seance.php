<?php

declare(strict_types=1);

class Seance
{
    private int $idSea;
    private string $datSea;   // format Y-m-d H:i:s
    private int $idFil;   // clé étrangère vers Film
    private int $idSal;   // clé étrangère vers Salle

    public function __construct(
        int $idSea = 0,
        string $datSea = '',
        int $idFil = 0,
        int $idSal = 0
    ) {
        $this->idSea = $idSea;
        $this->datSea = $datSea;
        $this->idFil = $idFil;
        $this->idSal = $idSal;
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

    public function getDatSea(): string
    {
        return $this->datSea;
    }

    public function setDatSea(string $datSea): self
    {
        $this->datSea = $datSea;
        return $this;
    }

    public function getIdFil(): int
    {
        return $this->idFil;
    }

    public function setIdFil(int $idFil): self
    {
        $this->idFil = $idFil;
        return $this;
    }

    public function getIdSal(): int
    {
        return $this->idSal;
    }

    public function setIdSal(int $idSal): self
    {
        $this->idSal = $idSal;
        return $this;
    }
}
