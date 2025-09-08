interface Booking {
  _id: string;
  roomId: string;
  bookerName: string;
  description: string;
  teammates: string[];
  expectedOccupancy: number;
  allowOthersToJoin: boolean;
  startTime: number;
  endTime: number;
}

interface Room {
  id: string;
  name: string;
  capacity: number;
}

interface BookingCalendarProps {
  bookings: Booking[];
  rooms: Room[];
  selectedRoom: Room | null;
  selectedDate: string;
}

export function BookingCalendar({ bookings, rooms, selectedRoom, selectedDate }: BookingCalendarProps) {
  const filteredBookings = selectedRoom 
    ? bookings.filter(booking => booking.roomId === selectedRoom.id)
    : bookings;

  const getRoomName = (roomId: string) => {
    return rooms.find(room => room.id === roomId)?.name || roomId;
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour < 20; hour++) {
      slots.push(hour);
    }
    return slots;
  };

  const isTimeSlotBooked = (hour: number) => {
    const slotStart = new Date(selectedDate + 'T' + hour.toString().padStart(2, '0') + ':00:00').getTime();
    const slotEnd = slotStart + 60 * 60 * 1000;

    return filteredBookings.some(booking => {
      return booking.startTime < slotEnd && booking.endTime > slotStart;
    });
  };

  const getBookingForTimeSlot = (hour: number) => {
    const slotStart = new Date(selectedDate + 'T' + hour.toString().padStart(2, '0') + ':00:00').getTime();
    const slotEnd = slotStart + 60 * 60 * 1000;

    return filteredBookings.find(booking => {
      return booking.startTime <= slotStart && booking.endTime > slotStart;
    });
  };

  if (filteredBookings.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-lg mb-2">No bookings found</div>
        <p className="text-gray-500">
          {selectedRoom ? `${selectedRoom.name} is available all day` : 'All rooms are available'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Timeline View */}
      <div className="grid grid-cols-1 gap-2">
        {getTimeSlots().map(hour => {
          const booking = getBookingForTimeSlot(hour);
          const isBooked = isTimeSlotBooked(hour);
          
          return (
            <div key={hour} className="flex items-center border-b border-gray-100 py-2">
              <div className="w-20 text-sm text-gray-500 font-mono">
                {hour.toString().padStart(2, '0')}:00
              </div>
              <div className="flex-1">
                {booking ? (
                  <div className="bg-blue-100 border border-blue-200 rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-blue-900">
                          {booking.bookerName}
                        </h4>
                        {!selectedRoom && (
                          <p className="text-sm text-blue-700">
                            {getRoomName(booking.roomId)}
                          </p>
                        )}
                      </div>
                      <div className="text-sm text-blue-600">
                        {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                      </div>
                    </div>
                    <p className="text-sm text-blue-800 mb-2">{booking.description}</p>
                    <div className="flex items-center gap-4 text-xs text-blue-600">
                      <span>👥 {booking.expectedOccupancy} people</span>
                      {booking.teammates.length > 0 && (
                        <span>Team: {booking.teammates.join(', ')}</span>
                      )}
                      {booking.allowOthersToJoin && (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded">
                          Open to join
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-400 text-sm py-2">Available</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Booking Cards */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Today's Bookings</h3>
        {filteredBookings.map((booking) => (
          <div key={booking._id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-semibold text-gray-900">{booking.bookerName}</h4>
                {!selectedRoom && (
                  <p className="text-sm text-gray-600">{getRoomName(booking.roomId)}</p>
                )}
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                </div>
                <div className="text-xs text-gray-500">
                  {Math.round((booking.endTime - booking.startTime) / (1000 * 60))} minutes
                </div>
              </div>
            </div>
            
            <p className="text-gray-700 mb-3">{booking.description}</p>
            
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">
                👥 {booking.expectedOccupancy} people
              </span>
              {booking.teammates.length > 0 && (
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                  Team: {booking.teammates.join(', ')}
                </span>
              )}
              {booking.allowOthersToJoin && (
                <span className="bg-green-100 text-green-700 px-2 py-1 rounded">
                  Open to others
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
