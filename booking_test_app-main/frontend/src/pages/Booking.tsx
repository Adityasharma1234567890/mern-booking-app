import { useQuery } from "react-query";
import * as apiClient from "../api-client";
import BookingForm from "../forms/BookingForm/BookingForm";
import { useSearchContext } from "../contexts/SearchContext";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import BookingDetailsSummary from "../components/BookingDetailsSummary";
import { useAppContext } from "../contexts/AppContext";

const Booking = () => {
  const search = useSearchContext();
  const { hotelId } = useParams();

  const [numberOfNights, setNumberOfNights] = useState<number>(0);

  useEffect(() => {
    if (search.checkIn && search.checkOut) {
      const nights =
        Math.abs(search.checkOut.getTime() - search.checkIn.getTime()) /
        (1000 * 60 * 60 * 24);

      setNumberOfNights(Math.ceil(nights));
    }
  }, [search.checkIn, search.checkOut]);

  const { data: paymentIntentData, error: paymentIntentError, isLoading: paymentIntentLoading } = useQuery(
    "createPaymentIntent",
    () =>
      apiClient.createPaymentIntent(
        hotelId as string,
        numberOfNights.toString()
      ),
    {
      enabled: !!hotelId && numberOfNights > 0,
    }
  );

  const { data: hotel } = useQuery(
    "fetchHotelByID",
    () => apiClient.fetchHotelById(hotelId as string),
    {
      enabled: !!hotelId,
    }
  );

  const { data: currentUser } = useQuery(
    "fetchCurrentUser",
    apiClient.fetchCurrentUser
  );

  if (!hotel) {
    return <></>;
  }

  // Debug information
  console.log("Booking Debug Info:", {
    currentUser: !!currentUser,
    paymentIntentData: !!paymentIntentData,
    paymentIntentError,
    paymentIntentLoading,
    numberOfNights,
    hotelId,
    razorpayKeyId: useAppContext().razorpayKeyId,
    checkIn: search.checkIn,
    checkOut: search.checkOut,
    checkInString: search.checkIn?.toISOString(),
    checkOutString: search.checkOut?.toISOString()
  });

  return (
    <div className="grid md:grid-cols-[1fr_2fr]">
      <BookingDetailsSummary
        checkIn={search.checkIn}
        checkOut={search.checkOut}
        adultCount={search.adultCount}
        childCount={search.childCount}
        numberOfNights={numberOfNights}
        hotel={hotel}
      />
      {currentUser && paymentIntentData && (
        <BookingForm
          currentUser={currentUser}
          paymentIntent={paymentIntentData}
        />
      )}
      {!currentUser && (
        <div className="p-4 bg-yellow-100 border border-yellow-400 rounded">
          <p className="text-yellow-800 font-semibold">Please log in to complete your booking.</p>
          <p className="text-yellow-700 text-sm mt-2">You need to be signed in to proceed with payment.</p>
        </div>
      )}
      {currentUser && paymentIntentLoading && (
        <div className="p-4 bg-blue-100 border border-blue-400 rounded">
          <p className="text-blue-800 font-semibold">Creating payment intent...</p>
          <p className="text-blue-700 text-sm mt-2">Please wait while we prepare your payment.</p>
        </div>
      )}
      {currentUser && numberOfNights === 0 && (
        <div className="p-4 bg-orange-100 border border-orange-400 rounded">
          <p className="text-orange-800 font-semibold">Invalid booking dates.</p>
          <p className="text-orange-700 text-sm mt-2">
            Please go back and select valid check-in and check-out dates. The dates must be different and check-out must be after check-in.
          </p>
        </div>
      )}
      {currentUser && numberOfNights > 0 && !paymentIntentData && !paymentIntentLoading && (
        <div className="p-4 bg-red-100 border border-red-400 rounded">
          <p className="text-red-800 font-semibold">Error: Unable to create payment intent.</p>
          <p className="text-red-700 text-sm mt-2">
            {paymentIntentError ? `Error: ${(paymentIntentError as Error).message}` : "This could be due to authentication issues or Razorpay configuration problems."}
          </p>
        </div>
      )}
    </div>
  );
};

export default Booking;
