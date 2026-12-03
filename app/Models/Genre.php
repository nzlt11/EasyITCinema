<?php

declare(strict_types=1);

class Genre
{
    private int $idGen;
    private string $nomGen;
    private string $desGen;

    public function __construct(
        int $idGen = 0,
        string $nomGen = '',
        string $desGen = ''
    ) {
        $this->idGen = $idGen;
        $this->nomGen = $nomGen;
        $this->desGen = $desGen;
    }

    public function getIdGen(): int
    {
        return $this->idGen;
    }

    public function setIdGen(int $idGen): self
    {
        $this->idGen = $idGen;
        return $this;
    }

    public function getNomGen(): string
    {
        return $this->nomGen;
    }

    public function setNomGen(string $nomGen): self
    {
        $this->nomGen = $nomGen;
        return $this;
    }

    public function getDesGen(): string
    {
        return $this->desGen;
    }

    public function setDesGen(string $desGen): self
    {
        $this->desGen = $desGen;
        return $this;
    }
}
