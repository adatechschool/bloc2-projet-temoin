import type { Atelier, ModificationAtelier, NouvelAtelier } from '../domain/atelier.js';
import type { Inscription } from '../domain/inscription.js';
import type { Role } from '../domain/personne.js';
import { ErreurConflit } from '../services/erreurs.js';
import type { AteliersRepository } from './ateliers.repository.js';
import type {
  InscriptionsRepository,
  InscriptionsVerrouillees,
} from './inscriptions.repository.js';
import type { PersonneAvecEmpreinte, PersonnesRepository } from './personnes.repository.js';

type AtelierStocke = Omit<Atelier, 'placesRestantes'>;

/**
 * Stockage en mémoire des ateliers et des inscriptions.
 * Il respecte les mêmes contrats que PostgreSQL : on s'en sert pour tester
 * les services en quelques millisecondes, sans base de données.
 */
export class StockageEnMemoire {
  ateliers: AtelierStocke[] = [];
  inscriptions: Inscription[] = [];
  private prochainId = 1;
  private horloge = 0;

  ajouterAtelier(
    atelier: Omit<AtelierStocke, 'id' | 'descriptionFalc'> & { descriptionFalc?: string | null },
  ): AtelierStocke {
    const stocke = { id: this.prochainId++, descriptionFalc: null, ...atelier };
    this.ateliers.push(stocke);
    return stocke;
  }

  /** Dates d'inscription strictement croissantes, pour un ordre de liste d'attente prévisible. */
  prochaineDate(): Date {
    return new Date(Date.UTC(2027, 0, 1) + this.horloge++ * 1000);
  }

  avecPlacesRestantes(atelier: AtelierStocke): Atelier {
    const confirmees = this.inscriptions.filter(
      (i) => i.atelierId === atelier.id && i.statut === 'confirmee',
    ).length;
    return { ...atelier, placesRestantes: atelier.places - confirmees };
  }
}

export class AteliersEnMemoire implements AteliersRepository {
  constructor(private readonly stockage: StockageEnMemoire) {}

  async lister(): Promise<Atelier[]> {
    return [...this.stockage.ateliers]
      .sort((a, b) => a.debut.getTime() - b.debut.getTime())
      .map((a) => this.stockage.avecPlacesRestantes(a));
  }

  async trouverParId(id: number): Promise<Atelier | undefined> {
    const atelier = this.stockage.ateliers.find((a) => a.id === id);
    return atelier && this.stockage.avecPlacesRestantes(atelier);
  }

  async creer({ creePar: _creePar, ...atelier }: NouvelAtelier): Promise<Atelier> {
    return this.stockage.avecPlacesRestantes(this.stockage.ajouterAtelier(atelier));
  }

  async modifier(id: number, modification: ModificationAtelier): Promise<Atelier | undefined> {
    const atelier = this.stockage.ateliers.find((a) => a.id === id);
    if (!atelier) return undefined;
    Object.assign(
      atelier,
      Object.fromEntries(Object.entries(modification).filter(([, v]) => v !== undefined)),
    );
    return this.stockage.avecPlacesRestantes(atelier);
  }

  async supprimer(id: number): Promise<boolean> {
    const avant = this.stockage.ateliers.length;
    this.stockage.ateliers = this.stockage.ateliers.filter((a) => a.id !== id);
    this.stockage.inscriptions = this.stockage.inscriptions.filter((i) => i.atelierId !== id);
    return this.stockage.ateliers.length < avant;
  }
}

export class InscriptionsEnMemoire implements InscriptionsRepository {
  constructor(private readonly stockage: StockageEnMemoire) {}

  async listerPourAtelier(atelierId: number): Promise<Inscription[]> {
    return this.stockage.inscriptions.filter((i) => i.atelierId === atelierId);
  }

  async listerPourPersonne(personneId: number): Promise<Inscription[]> {
    return this.stockage.inscriptions.filter((i) => i.personneId === personneId);
  }

  async avecAtelierVerrouille<T>(
    atelierId: number,
    travail: (inscriptions: InscriptionsVerrouillees) => Promise<T>,
  ): Promise<T> {
    // En mémoire, un seul processus : pas besoin de verrou réel.
    const s = this.stockage;
    const deLAtelier = () => s.inscriptions.filter((i) => i.atelierId === atelierId);
    return travail({
      async trouver(personneId) {
        return deLAtelier().find((i) => i.personneId === personneId);
      },
      async compterConfirmees() {
        return deLAtelier().filter((i) => i.statut === 'confirmee').length;
      },
      async ajouter(personneId, statut) {
        const inscription = { atelierId, personneId, statut, inscritLe: s.prochaineDate() };
        s.inscriptions.push(inscription);
        return inscription;
      },
      async retirer(personneId) {
        s.inscriptions = s.inscriptions.filter(
          (i) => !(i.atelierId === atelierId && i.personneId === personneId),
        );
      },
      async premiereEnAttente() {
        return deLAtelier()
          .filter((i) => i.statut === 'en_attente')
          .sort((a, b) => a.inscritLe.getTime() - b.inscritLe.getTime())[0];
      },
      async confirmer(personneId) {
        const inscription = deLAtelier().find((i) => i.personneId === personneId);
        if (inscription) inscription.statut = 'confirmee';
      },
    });
  }
}

export class PersonnesEnMemoire implements PersonnesRepository {
  personnes: PersonneAvecEmpreinte[] = [];

  async trouverParEmail(email: string) {
    return this.personnes.find((p) => p.email.toLowerCase() === email.toLowerCase());
  }

  async trouverParId(id: number) {
    const personne = this.personnes.find((p) => p.id === id);
    if (!personne) return undefined;
    const { motDePasseHash: _empreinte, ...sansEmpreinte } = personne;
    return sansEmpreinte;
  }

  async creer(p: { nom: string; email: string; role: Role; motDePasseHash: string }) {
    if (await this.trouverParEmail(p.email)) {
      throw new ErreurConflit('Cet enregistrement existe déjà.');
    }
    const personne = { id: this.personnes.length + 1, ...p };
    this.personnes.push(personne);
    return { id: personne.id, nom: p.nom, email: p.email, role: p.role };
  }
}
