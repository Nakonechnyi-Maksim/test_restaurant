import { useState } from "react";
import styles from "../styles/globals.module.css";

interface Table {
  id: number;
  status: "available" | "occupied" | "reserved";
}

interface Reservation {
  id: number;
  name: string;
  phone: string;
  partySize: number;
  datetime: string;
  specialRequests?: string;
  tableId: number;
  walkIn?: boolean;
}

export default function RestaurantTableManagementApp() {
  const [tables, setTables] = useState<Record<number, Table>>(
    Object.fromEntries(
      Array.from({ length: 10 }, (_, i) => [
        i + 1,
        { id: i + 1, status: "available" },
      ])
    )
  );
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [form, setForm] = useState<Partial<Reservation>>({});

  const handleTableClick = (table: Table) => {
    if (table.status === "available") {
      setForm({ ...form, tableId: table.id });
    }
  };

  const handleReserve = () => {
    const selectedId = form.tableId;
    const selectedTable = selectedId ? tables[selectedId] : undefined;

    if (
      form.name &&
      form.phone &&
      form.partySize &&
      form.datetime &&
      selectedId !== undefined &&
      selectedTable?.status === "available"
    ) {
      const newReservation: Reservation = {
        id: Date.now(),
        name: form.name,
        phone: form.phone,
        partySize: form.partySize,
        datetime: form.datetime,
        specialRequests: form.specialRequests || "",
        tableId: selectedId,
        walkIn: false,
      };

      setReservations([...reservations, newReservation]);
      setTables({
        ...tables,
        [selectedId]: { ...tables[selectedId], status: "reserved" },
      });
      setForm({});
    } else {
      alert("The selected table is already occupied or reserved.");
    }
  };

  const handleWalkIn = () => {
    const availableEntry = Object.entries(tables).find(
      ([_, table]) => table.status === "available"
    );
    if (!availableEntry) return alert("No available tables for walk-in.");

    const [id, availableTable] = availableEntry;

    const walkInReservation: Reservation = {
      id: Date.now(),
      name: "Walk-In",
      phone: "N/A",
      partySize: 2,
      datetime: new Date().toISOString(),
      specialRequests: "",
      tableId: availableTable.id,
      walkIn: true,
    };

    setReservations([...reservations, walkInReservation]);
    setTables({
      ...tables,
      [availableTable.id]: { ...availableTable, status: "occupied" },
    });
  };

  const getAnalytics = () => {
    const total = reservations.length;
    const walkIns = reservations.filter((r) => r.walkIn).length;
    const peakHour = [...reservations]
      .map((r) => new Date(r.datetime).getHours())
      .reduce((acc, hour) => {
        acc[hour] = (acc[hour] || 0) + 1;
        return acc;
      }, {} as Record<number, number>);
    const busiestHour = Object.entries(peakHour).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0];

    return { total, walkIns, busiestHour };
  };

  const { total, walkIns, busiestHour } = getAnalytics();

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Restaurant Table Management</h1>

      <div className={styles.tableGrid}>
        {Object.values(tables).map((table) => (
          <div
            key={table.id}
            className={`${styles.tableCard} ${
              table.status === "available"
                ? styles.tableAvailable
                : table.status === "reserved"
                ? styles.tableReserved
                : styles.tableOccupied
            } ${form.tableId === table.id ? styles.tableSelected : ""}`}
            onClick={() => handleTableClick(table)}
            style={{
              cursor: table.status === "available" ? "pointer" : "default",
            }}
          >
            Table {table.id}
            <div className={styles.statusText}>{table.status}</div>
          </div>
        ))}
      </div>

      <div className={styles.formSection}>
        <h2 className={styles.formTitle}>New Reservation</h2>
        <input
          className={styles.inputField}
          placeholder="Name"
          value={form.name || ""}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          className={styles.inputField}
          placeholder="Phone"
          value={form.phone || ""}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <input
          className={styles.inputField}
          placeholder="Party Size"
          type="number"
          value={form.partySize || ""}
          onChange={(e) =>
            setForm({ ...form, partySize: parseInt(e.target.value) })
          }
        />
        <input
          className={styles.inputField}
          placeholder="Date & Time"
          type="datetime-local"
          value={form.datetime || ""}
          onChange={(e) => setForm({ ...form, datetime: e.target.value })}
        />
        <input
          className={styles.inputField}
          placeholder="Special Requests"
          value={form.specialRequests || ""}
          onChange={(e) =>
            setForm({ ...form, specialRequests: e.target.value })
          }
        />
        <button
          className={styles.buttonReserve}
          onClick={handleReserve}
          type="button"
        >
          Reserve Table
        </button>
        <button
          className={styles.buttonWalkIn}
          onClick={handleWalkIn}
          type="button"
        >
          Walk-in Customer
        </button>
      </div>

      <div className={styles.analyticsSection}>
        <h2 className={styles.analyticsTitle}>Reservations</h2>
        {reservations.map((r) => (
          <div key={r.id} className={styles.reservationCard}>
            Table {r.tableId} {r.walkIn ? "walk-in" : "reserved by " + r.name} (
            {r.partySize} people ) on {new Date(r.datetime).toLocaleString()}
            {r.specialRequests && (
              <div>special requests: {r.specialRequests}</div>
            )}
          </div>
        ))}
      </div>

      <div className={styles.analyticsSection}>
        <h2 className={styles.analyticsTitle}>Analytics</h2>
        <p>Total reservations: {total}</p>
        <p>Walk-ins: {walkIns}</p>
        <p>Peak hour: {busiestHour ? `${busiestHour}:00` : "N/A"}</p>
      </div>
    </div>
  );
}
