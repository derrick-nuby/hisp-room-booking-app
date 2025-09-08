import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { RoomList } from "./components/RoomList";
import { BookingForm } from "./components/BookingForm";
import { BookingCalendar } from "./components/BookingCalendar";
import { Toaster } from "sonner";
import roomsData from "./data/rooms.json";

interface Room {
  id: string;
  name: string;
  capacity: number;
  description: string;
  amenities: string[];
}

export default function App() {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showBookingForm, setShowBookingForm] = useState(false);

  const bookings = useQuery(api.bookings.getAllBookings, { date: selectedDate });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">HISP Rwanda Room Booking System</h1>
          <p className="text-gray-600 mt-2">Book meeting rooms and collaborative spaces</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Room List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold mb-4">Available Rooms</h2>
              <RoomList
                rooms={roomsData}
                selectedRoom={selectedRoom}
                onRoomSelect={setSelectedRoom}
                onBookRoom={() => setShowBookingForm(true)}
              />
            </div>
          </div>

          {/* Calendar and Bookings */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">
                  {selectedRoom ? `${selectedRoom.name} Schedule` : 'All Bookings'}
                </h2>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <BookingCalendar
                bookings={bookings || []}
                rooms={roomsData}
                selectedRoom={selectedRoom}
                selectedDate={selectedDate}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Booking Form Modal */}
      {showBookingForm && selectedRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <BookingForm
              room={selectedRoom}
              selectedDate={selectedDate}
              onClose={() => setShowBookingForm(false)}
              onSuccess={() => {
                setShowBookingForm(false);
              }}
            />
          </div>
        </div>
      )}

      <Toaster />

      <footer>
        <div className="py-6 text-center text-gray-500 text-sm bg-white">
          &copy; {new Date().getFullYear()} HISP Rwanda. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
