<?php

declare(strict_types=1);

class Utilisateur
{
    private int $idUti;
    private string $nomUti;
    private string $preUti;
    private string $emaUti;
    private string $tel;
    private int $staUti;

    public function __construct(
        int $idUti = 0,
        string $nomUti = '',
        string $preUti = '',
        string $emaUti = '',
        string $tel = '',
        int $staUti = 0
    ) {
        $this->idUti  = $idUti;
        $this->nomUti = $nomUti;
        $this->preUti = $preUti;
        $this->emaUti = $emaUti;
        $this->tel    = $tel;
        $this->staUti = $staUti;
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

    public function getNomUti(): string
    {
        return $this->nomUti;
    }

    public function setNomUti(string $nomUti): self
    {
        $this->nomUti = $nomUti;
        return $this;
    }

    public function getPreUti(): string
    {
        return $this->preUti;
    }

    public function setPreUti(string $preUti): self
    {
        $this->preUti = $preUti;
        return $this;
    }

    public function getEmaUti(): string
    {
        return $this->emaUti;
    }

    public function setEmaUti(string $emaUti): self
    {
        $this->emaUti = $emaUti;
        return $this;
    }

    public function getTel(): string
    {
        return $this->tel;
    }

    public function setTel(string $tel): self
    {
        $this->tel = $tel;
        return $this;
    }

    public function getStaUti(): int
    {
        return $this->staUti;
    }

    public function setStaUti(int $staUti): self
    {
        $this->staUti = $staUti;
        return $this;
    }
}
