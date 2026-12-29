'use client';
export default function Imprimer({ retour, admin }) {
  return <div className="rang noimp"><button className="btn b1" onClick={() => print()}>Imprimer ou garder en PDF</button><a className="btn b2 bord" href={retour}>Voir le projet</a>{admin ? <a className="btn b2 bord" href={admin}>Retour à l’admin</a> : null}</div>;
}
