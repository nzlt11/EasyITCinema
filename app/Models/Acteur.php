<?php

declare(strict_types=1);

class Acteur
{
    private int $idAct;
    private string $nomAct;
    private string $preAct;
    private string $affAct;

    public function __construct(
        int $idAct = 0,
        string $nomAct = '',
        string $preAct = '',
        string $affAct = ''
    ) {
        $this->idAct = $idAct;
        $this->nomAct = $nomAct;
        $this->preAct = $preAct;
        $this->affAct = $affAct;
    }

    public function getIdAct(): int
    {
        return $this->idAct;
    }

    public function setIdAct(int $idAct): self
    {
        $this->idAct = $idAct;
        return $this;
    }

    public function getNomAct(): string
    {
        return $this->nomAct;
    }

    public function setNomAct(string $nomAct): self
    {
        $this->nomAct = $nomAct;
        return $this;
    }

    public function getPreAct(): string
    {
        return $this->preAct;
    }

    public function setPreAct(string $preAct): self
    {
        $this->preAct = $preAct;
        return $this;
    }

    public function getAffAct(): string
    {
        return $this->affAct;
    }

    public function setAffAct(string $affAct): self
    {
        $this->affAct = $affAct;
        return $this;
    }
}
