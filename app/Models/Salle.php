<?php

declare(strict_types=1);

class Salle
{
    private int $idSal;
    private string $nomSal;
    private int $capSal;
    private int $idCin;   // clé étrangère vers Cinema

    public function __construct(
        int $idSal = 0,
        string $nomSal = '',
        int $capSal = 0,
        int $idCin = 0
    ) {
        $this->idSal = $idSal;
        $this->nomSal = $nomSal;
        $this->capSal = $capSal;
        $this->idCin = $idCin;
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

    public function getNomSal(): string
    {
        return $this->nomSal;
    }

    public function setNomSal(string $nomSal): self
    {
        $this->nomSal = $nomSal;
        return $this;
    }

    public function getCapSal(): int
    {
        return $this->capSal;
    }

    public function setCapSal(int $capSal): self
    {
        $this->capSal = $capSal;
        return $this;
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
}
