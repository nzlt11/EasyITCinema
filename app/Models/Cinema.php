<?php

declare(strict_types=1);

class Cinema
{
    private int $idCin;
    private string $nomCin;
    private string $vilCin;
    private string $adrCin;
    private string $telCin;
    private string $codPosCin;
    private string $emaCin;

    public function __construct(
        int $idCin = 0,
        string $nomCin = '',
        string $vilCin = '',
        string $adrCin = '',
        string $telCin = '',
        string $codPosCin = '',
        string $emaCin = ''
    ) {
        $this->idCin = $idCin;
        $this->nomCin = $nomCin;
        $this->vilCin = $vilCin;
        $this->adrCin = $adrCin;
        $this->telCin = $telCin;
        $this->codPosCin = $codPosCin;
        $this->emaCin = $emaCin;
    }

    public function getIdCin(): int
    {
        return $this->idCin;
    }

    public function setIdCin(int $idCin): self
    {
        $this->idCin = $idCin;
        return $this;
    }

    public function getNomCin(): string
    {
        return $this->nomCin;
    }

    public function setNomCin(string $nomCin): self
    {
        $this->nomCin = $nomCin;
        return $this;
    }

    public function getVilCin(): string
    {
        return $this->vilCin;
    }

    public function setVilCin(string $vilCin): self
    {
        $this->vilCin = $vilCin;
        return $this;
    }

    public function getAdrCin(): string
    {
        return $this->adrCin;
    }

    public function setAdrCin(string $adrCin): self
    {
        $this->adrCin = $adrCin;
        return $this;
    }

    public function getTelCin(): string
    {
        return $this->telCin;
    }

    public function setTelCin(string $telCin): self
    {
        $this->telCin = $telCin;
        return $this;
    }

    public function getCodPosCin(): string
    {
        return $this->codPosCin;
    }

    public function setCodPosCin(string $codPosCin): self
    {
        $this->codPosCin = $codPosCin;
        return $this;
    }

    public function getEmaCin(): string
    {
        return $this->emaCin;
    }

    public function setEmaCin(string $emaCin): self
    {
        $this->emaCin = $emaCin;
        return $this;
    }
}
