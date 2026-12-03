<?php

declare(strict_types=1);

class Realisateur
{
    private int $idRea;
    private string $nomRea;
    private string $preRea;
    private string $affRea;

    public function __construct(
        int $idRea = 0,
        string $nomRea = '',
        string $preRea = '',
        string $affRea = ''
    ) {
        $this->idRea = $idRea;
        $this->nomRea = $nomRea;
        $this->preRea = $preRea;
        $this->affRea = $affRea;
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

    public function getNomRea(): string
    {
        return $this->nomRea;
    }

    public function setNomRea(string $nomRea): self
    {
        $this->nomRea = $nomRea;
        return $this;
    }

    public function getPreRea(): string
    {
        return $this->preRea;
    }

    public function setPreRea(string $preRea): self
    {
        $this->preRea = $preRea;
        return $this;
    }

    public function getAffRea(): string
    {
        return $this->affRea;
    }

    public function setAffRea(string $affRea): self
    {
        $this->affRea = $affRea;
        return $this;
    }
}
