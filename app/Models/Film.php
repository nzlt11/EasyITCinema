<?php

declare(strict_types=1);

class Film
{
    private int $idFil;
    private string $titFil;
    private string $synFil;
    private string $datSorFil;   // format Y-m-d
    private int $durFil;   // durée en minutes
    private string $teaFil;
    private string $affFil;
    private int $idRea;   // clé étrangère vers Realisateur

    public function __construct(
        int $idFil = 0,
        string $titFil = '',
        string $synFil = '',
        string $datSorFil = '',
        int $durFil = 0,
        string $teaFil = '',
        string $affFil = '',
        int $idRea = 0
    ) {
        $this->idFil = $idFil;
        $this->titFil = $titFil;
        $this->synFil = $synFil;
        $this->datSorFil = $datSorFil;
        $this->durFil = $durFil;
        $this->teaFil = $teaFil;
        $this->affFil = $affFil;
        $this->idRea = $idRea;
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

    public function getTitFil(): string
    {
        return $this->titFil;
    }

    public function setTitFil(string $titFil): self
    {
        $this->titFil = $titFil;
        return $this;
    }

    public function getSynFil(): string
    {
        return $this->synFil;
    }

    public function setSynFil(string $synFil): self
    {
        $this->synFil = $synFil;
        return $this;
    }

    public function getDatSorFil(): string
    {
        return $this->datSorFil;
    }

    public function setDatSorFil(string $datSorFil): self
    {
        $this->datSorFil = $datSorFil;
        return $this;
    }

    public function getDurFil(): int
    {
        return $this->durFil;
    }

    public function setDurFil(int $durFil): self
    {
        $this->durFil = $durFil;
        return $this;
    }

    public function getTeaFil(): string
    {
        return $this->teaFil;
    }

    public function setTeaFil(string $teaFil): self
    {
        $this->teaFil = $teaFil;
        return $this;
    }

    public function getAffFil(): string
    {
        return $this->affFil;
    }

    public function setAffFil(string $affFil): self
    {
        $this->affFil = $affFil;
        return $this;
    }

    public function getIdRea(): int
    {
        return $this->idRea;
    }

    public function setIdRea(int $idRea): self
    {
        $this->idRea = $idRea;
        return $this;
    }
}
